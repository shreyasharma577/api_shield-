const dns = require("dns/promises");
const net = require("net");

// OUR server opens the URLs that users type.
// Without this file, someone could type http://localhost or a private address
// and use our server to reach things they should not see.
// This attack is called SSRF.

// Private and local addresses that must never be opened
const blocked = new net.BlockList();
blocked.addSubnet("0.0.0.0", 8, "ipv4");
blocked.addSubnet("10.0.0.0", 8, "ipv4");
blocked.addSubnet("100.64.0.0", 10, "ipv4");
blocked.addSubnet("127.0.0.0", 8, "ipv4"); // localhost
blocked.addSubnet("169.254.0.0", 16, "ipv4"); // private data of cloud servers
blocked.addSubnet("172.16.0.0", 12, "ipv4");
blocked.addSubnet("192.168.0.0", 16, "ipv4"); // home WiFi
// The same kind of addresses in the newer IPv6 format
blocked.addAddress("::1", "ipv6"); // localhost
blocked.addAddress("::", "ipv6");
blocked.addSubnet("fc00::", 7, "ipv6");
blocked.addSubnet("fe80::", 10, "ipv6");

// Returns an error message, or null if the URL is fine
const getUrlError = async (text) => {
    let url;

    try {
        url = new URL(text);
    } catch (error) {
        return "Enter a full URL, starting with https://";
    }

    if (url.protocol !== "https:" && url.protocol !== "http:") {
        return "The URL must start with https:// or http://";
    }

    // On your laptop we skip the check below, so you can test the demo API
    if (process.env.ALLOW_LOCAL_URLS === "true") {
        return null;
    }

    try {
        // Find the real IP addresses behind the website name
        const addresses = await dns.lookup(url.hostname, { all: true });
        const isPrivate = addresses.some((item) => blocked.check(item.address, `ipv${item.family}`));

        if (isPrivate) {
            return "Private and local addresses are not allowed. Use a public URL.";
        }
    } catch (error) {
        return "This website could not be found";
    }

    return null;
};

module.exports = { getUrlError };
