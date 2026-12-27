package app.sixtysec.news;

import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/** Fetches news. Only the hosts below can be reached, over HTTPS, including after a redirect. */
final class Net {
    static final Set<String> HOSTS = new HashSet<String>(Arrays.asList(
        "feeds.feedburner.com", "www.bleepingcomputer.com", "www.securityweek.com", "therecord.media",
        "securityaffairs.com", "www.cisa.gov", "raw.githubusercontent.com", "services.nvd.nist.gov", "api.ransomware.live"));

    static boolean allowed(URL u) {
        return "https".equals(u.getProtocol()) && HOSTS.contains(u.getHost()) && u.getUserInfo() == null
            && (u.getPort() == -1 || u.getPort() == 443);
    }

    static HttpURLConnection open(String address, String agent) throws IOException {
        URL u = new URL(address);
        for (int hop = 0; hop < 5; hop++) {
            if (!allowed(u)) throw new IOException("Host not allowed: " + u.getHost());
            HttpURLConnection c = (HttpURLConnection) u.openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            c.setRequestProperty("User-Agent", agent);
            c.setRequestProperty("Accept", "application/rss+xml, application/xml, application/json, */*;q=0.5");
            int code = c.getResponseCode();
            if (code < 300 || code > 399 || c.getHeaderField("Location") == null) return c;
            u = new URL(u, c.getHeaderField("Location"));
            c.disconnect();
        }
        throw new IOException("Too many redirects");
    }
}
