const checkModel = require("../models/checkModel");
const endpointModel = require("../models/endpointModel");
const findingModel = require("../models/findingModel");
const alertModel = require("../models/alertModel");
const { getUrlError } = require("./urlService");

// This is the heart of APIShield. Read runCheck() at the bottom first.

// Look at the response headers and return 5 security results
const checkSecurity = (url, headers) => {
    const isHttps = url.startsWith("https://");
    const server = headers.get("server") || "";

    return [
        {
            rule: "HTTPS",
            passed: isHttps,
            severity: "high",
            fix: "Serve the API over HTTPS"
        },
        {
            rule: "STRICT_TRANSPORT_SECURITY",
            passed: isHttps && headers.has("strict-transport-security"),
            severity: "medium",
            fix: "Add the header Strict-Transport-Security: max-age=31536000"
        },
        {
            rule: "X_CONTENT_TYPE_OPTIONS",
            passed: headers.get("x-content-type-options") === "nosniff",
            severity: "low",
            fix: "Add the header X-Content-Type-Options: nosniff"
        },
        {
            rule: "X_POWERED_BY",
            passed: !headers.has("x-powered-by"),
            severity: "low",
            fix: "In Express: app.disable('x-powered-by')"
        },
        {
            rule: "SERVER_VERSION",
            passed: !/\d/.test(server), // a number like nginx/1.18.0 shows the version
            severity: "low",
            fix: "Remove the version number from the Server header"
        }
    ];
};

// Call the URL and measure how long it takes
const callApi = async (endpoint) => {
    // Check the URL again, because a website can change its address later
    const urlError = await getUrlError(endpoint.url);

    if (urlError) {
        return { status: "DOWN", httpCode: null, latencyMs: 0, error: urlError, findings: null };
    }

    const startTime = Date.now();

    try {
        const response = await fetch(endpoint.url, {
            method: endpoint.method,
            redirect: "manual", // don't follow the API to a different address
            signal: AbortSignal.timeout(endpoint.timeoutMs) // stop waiting after this time
        });

        const latencyMs = Date.now() - startTime;

        // We only need the status and headers, so we don't download the body
        if (response.body) {
            await response.body.cancel();
        }

        let status = "UP";
        let error = null;

        if (response.status !== endpoint.expectedStatus) {
            status = "DOWN";
            error = `Expected ${endpoint.expectedStatus}, got ${response.status}`;
        } else if (latencyMs > endpoint.latencyThresholdMs) {
            status = "DEGRADED";
            error = `Slower than ${endpoint.latencyThresholdMs} ms`;
        }

        const findings = checkSecurity(endpoint.url, response.headers);

        return { status, httpCode: response.status, latencyMs, error, findings };

    } catch (error) {
        // We come here if there was no response at all
        const latencyMs = Date.now() - startTime;
        const message = error.name === "TimeoutError"
            ? `No response in ${endpoint.timeoutMs} ms`
            : "Could not connect to this URL";

        return { status: "DOWN", httpCode: null, latencyMs, error: message, findings: null };
    }
};

// Open an alert when something breaks, close it when it works again
const updateAlert = async (endpointId, result) => {
    const openAlert = await alertModel.getOpenAlert(endpointId);

    // Same problem as before, so there is nothing to change
    if (openAlert && openAlert.status === result.status) {
        return;
    }

    if (openAlert) {
        await alertModel.resolveAlert(openAlert.id);
    }

    if (result.status !== "UP") {
        await alertModel.createAlert(endpointId, result.status, result.error);
    }
};

// Everything that happens when the user clicks "Run check"
const runCheck = async (endpoint) => {
    // 1. Call the API
    const result = await callApi(endpoint);

    // 2. Save the result
    const checkId = await checkModel.createCheck(endpoint.id, result);
    await endpointModel.saveLatestResult(endpoint.id, result.status, result.latencyMs);

    // 3. Save the security results (only if we got a response)
    if (result.findings) {
        await findingModel.replaceFindings(endpoint.id, result.findings);
    }

    // 4. Open or close an alert
    await updateAlert(endpoint.id, result);

    return { id: checkId, ...result, findings: result.findings || [], checkedAt: new Date() };
};

module.exports = { runCheck };
