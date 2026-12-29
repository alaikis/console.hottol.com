package com.hottol.sdk;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/**
 * HOTTOL Open SDK (Java) — Admin HMAC / Open Gateway / AppToken client（零外部依赖，JDK 17+）。
 */
public class HottolClient {
    public static final String DEFAULT_BASE_URL = "https://api.hottol.com/iam";
    public static final String DEFAULT_GW_BASE_URL = "https://api.hottol.com/op";

    private String baseUrl;
    private String gwBaseUrl;
    private String key;
    private String secret;
    private String token;
    private String tenantId;
    private int timeoutMs = 30000;
    private boolean throwOnError = true;

    public HottolClient() {
        this(DEFAULT_BASE_URL, DEFAULT_GW_BASE_URL);
    }

    public HottolClient(String baseUrl, String gwBaseUrl) {
        this.baseUrl = trimEnd(baseUrl == null ? DEFAULT_BASE_URL : baseUrl);
        this.gwBaseUrl = trimEnd(gwBaseUrl == null ? DEFAULT_GW_BASE_URL : gwBaseUrl);
        this.key = "";
        this.secret = "";
        this.token = "";
        this.tenantId = "";
    }

    public HottolClient key(String key, String secret) { this.key = key == null ? "" : key; this.secret = secret == null ? "" : secret; return this; }
    public HottolClient token(String token) { this.token = token == null ? "" : token; return this; }
    public HottolClient tenantId(String tenantId) { this.tenantId = tenantId == null ? "" : tenantId; return this; }
    public HottolClient timeoutMs(int timeoutMs) { this.timeoutMs = timeoutMs; return this; }
    public HottolClient throwOnError(boolean throwOnError) { this.throwOnError = throwOnError; return this; }

    public String sign(Map<String, Object> data) { return getSignature(data, secret); }

    public static Object sortObjectKeys(Object v) {
        if (v instanceof Map<?, ?>) {
            List<String> keys = new ArrayList<>();
            for (Object k : ((Map<?, ?>) v).keySet()) keys.add(String.valueOf(k));
            Collections.sort(keys);
            Map<String, Object> out = new LinkedHashMap<>();
            for (String k : keys) out.put(k, sortObjectKeys(((Map<?, ?>) v).get(k)));
            return out;
        }
        if (v instanceof List<?>) {
            List<Object> out = new ArrayList<>();
            for (Object item : (List<?>) v) out.add(sortObjectKeys(item));
            return out;
        }
        return v;
    }

    public static String toSignValue(Object v) {
        if (v == null) return "";
        if (v instanceof Boolean) return ((Boolean) v) ? "true" : "false";
        if (v instanceof Map<?, ?> || v instanceof List<?>) return Json.stringify(sortObjectKeys(v));
        return String.valueOf(v);
    }

    public static String getSignature(Map<String, Object> data, String secret) {
        List<String> keys = new ArrayList<>(data.keySet());
        Collections.sort(keys);
        List<String> parts = new ArrayList<>();
        for (String k : keys) parts.add(k + "=" + toSignValue(data.get(k)));
        String raw = String.join("&", parts);
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec((secret == null ? "" : secret).getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] sig = mac.doFinal(raw.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : sig) hex.append(String.format("%02x", b & 0xff));
            return Base64.getEncoder().encodeToString(hex.toString().getBytes(StandardCharsets.US_ASCII));
        } catch (Exception e) {
            throw new HottolError("Failed to sign: " + e.getMessage());
        }
    }

    public static boolean verifySignature(Map<String, Object> data, String signature, String secret) {
        return getSignature(data, secret).equals(signature);
    }

    private Map<String, String> headers(Map<String, String> extra) {
        Map<String, String> h = new LinkedHashMap<>();
        h.put("Content-Type", "application/json");
        if (extra != null) h.putAll(extra);
        if (tenantId != null && !tenantId.isEmpty()) h.put("X-Tenant-Id", tenantId);
        return h;
    }

    private static String newNonce() {
        byte[] buf = new byte[16];
        new SecureRandom().nextBytes(buf);
        StringBuilder sb = new StringBuilder();
        for (byte b : buf) sb.append(String.format("%02x", b & 0xff));
        return sb.toString();
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> request(String method, String url, Map<String, String> headers, Object payload) {
        HttpURLConnection conn = null;
        try {
            conn = (HttpURLConnection) new URL(url).openConnection();
            conn.setRequestMethod(method);
            conn.setConnectTimeout(timeoutMs);
            conn.setReadTimeout(timeoutMs);
            conn.setDoOutput(true);
            for (Map.Entry<String, String> e : headers.entrySet()) conn.setRequestProperty(e.getKey(), e.getValue());
            byte[] body = Json.stringify(payload == null ? Collections.emptyMap() : payload).getBytes(StandardCharsets.UTF_8);
            try (OutputStream os = conn.getOutputStream()) { os.write(body); }
            int status = conn.getResponseCode();
            InputStream stream = status >= 200 && status < 300 ? conn.getInputStream() : conn.getErrorStream();
            String text = stream == null ? "" : readAll(stream);
            Map<String, Object> data = Json.parseObject(text);
            if (data == null && !text.isEmpty()) {
                data = new LinkedHashMap<>();
                data.put("raw", text);
            }
            if (status < 200 || status >= 300) {
                String msg = data != null && data.get("msg") != null ? String.valueOf(data.get("msg")) : ("HTTP " + status);
                throw new HottolError(msg, status, null, data);
            }
            if (throwOnError && data != null && data.get("code") instanceof Number) {
                int code = ((Number) data.get("code")).intValue();
                if (code != 200) {
                    String msg = data.get("msg") != null ? String.valueOf(data.get("msg")) : ("API error " + code);
                    throw new HottolError(msg, status, code, data);
                }
            }
            return data;
        } catch (HottolError e) {
            throw e;
        } catch (IOException e) {
            throw new HottolError(e.getMessage() == null ? "Network error" : e.getMessage());
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private static String readAll(InputStream in) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[4096];
        int n;
        while ((n = in.read(buf)) >= 0) out.write(buf, 0, n);
        return out.toString(StandardCharsets.UTF_8.name());
    }

    public Map<String, Object> adminPost(String path, Map<String, Object> params) {
        if (key.isEmpty() || secret.isEmpty()) throw new HottolError("key and secret are required for adminPost");
        if (params == null || params.isEmpty()) throw new HottolError("params cannot be empty");
        Map<String, Object> biz = new LinkedHashMap<>(params);
        biz.put("timestamp", System.currentTimeMillis() / 1000L);
        biz.put("nonce", newNonce());
        String signature = getSignature(biz, secret);
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("key", key);
        payload.put("bizContent", Json.stringify(biz));
        Map<String, String> extra = new LinkedHashMap<>();
        extra.put("Authorization", signature);
        return request("POST", buildUrl(baseUrl, path), headers(extra), payload);
    }

    public Map<String, Object> openPost(String path, Map<String, Object> params) {
        return request("POST", buildUrl(gwBaseUrl, path), headers(null), params == null ? new LinkedHashMap<>() : params);
    }

    public Map<String, Object> post(String path, Map<String, Object> params) {
        Map<String, String> extra = new LinkedHashMap<>();
        if (token != null && !token.isEmpty()) extra.put("Authorization", "AppToken " + token);
        return request("POST", buildUrl(baseUrl, path), headers(extra), params == null ? new LinkedHashMap<>() : params);
    }

    public Map<String, Object> getLanguages() { return openPost("/open/language/list", new LinkedHashMap<>()); }
    public Map<String, Object> getCountries() { return openPost("/open/country/list", new LinkedHashMap<>()); }
    public Map<String, Object> getCurrencies() { return openPost("/open/currency/list", new LinkedHashMap<>()); }
    public Map<String, Object> getCurrentUser() { return post("/system/user/current", new LinkedHashMap<>()); }
    public Map<String, Object> getUserMenu() { return post("/system/user/menu/list", new LinkedHashMap<>()); }
    public Map<String, Object> sendSms(Map<String, Object> params) { return post("/merchant/sms/send", params); }
    public Map<String, Object> sendEmail(Map<String, Object> params) { return post("/merchant/ses/send", params); }

    private static String buildUrl(String base, String path) {
        if (path.startsWith("http://") || path.startsWith("https://")) return path;
        return base + (path.startsWith("/") ? path : "/" + path);
    }

    private static String trimEnd(String s) {
        int end = s.length();
        while (end > 0 && s.charAt(end - 1) == '/') end--;
        return s.substring(0, end);
    }
}
