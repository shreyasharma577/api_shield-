const db = require("../config/db");

// Remove the old security results and save the new ones
const replaceFindings = async (endpointId, findings) => {
    await db.query("DELETE FROM findings WHERE endpoint_id = ?", [endpointId]);

    for (const finding of findings) {
        await db.query(
            "INSERT INTO findings (endpoint_id, rule_name, passed, severity, fix) VALUES (?, ?, ?, ?, ?)",
            [endpointId, finding.rule, finding.passed, finding.severity, finding.fix]
        );
    }
};

const getFindingsByEndpoint = async (endpointId) => {
    const [rows] = await db.query(
        "SELECT rule_name AS rule, passed, severity, fix FROM findings WHERE endpoint_id = ? ORDER BY finding_id",
        [endpointId]
    );

    // MySQL saves true/false as 1/0, so we change it back
    return rows.map((row) => ({ ...row, passed: row.passed === 1 }));
};

module.exports = { replaceFindings, getFindingsByEndpoint };
