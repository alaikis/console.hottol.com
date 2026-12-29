package com.hottol.sdk;

import com.sun.net.httpserver.HttpServer;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;

/** 零依赖自测入口（javac/java 直接运行，无需 JUnit）。 */
public class HottolClientTest {
    private static void check(boolean cond, String msg) {
        if (!cond) throw new AssertionError(msg);
    }

    public static void main(String[] args) throws Exception {
        // 1. 跨语言签名向量
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("b", "2");
        Map<String, Object> nested = new LinkedHashMap<>();
        nested.put("y", 1);
        List<Object> arr = new ArrayList<>();
        arr.add(true);
        arr.add("hi");
        nested.put("x", arr);
        data.put("a", nested);
        String sig = HottolClient.getSignature(data, "test-secret");
        check("MWIxZmZmODE5YTg1M2EzZWY5NGU5YTc4YTkwNGViYzA1M2M3MjEzNjFlZTdhMjFjMTc0NGQ2YzkwODA0OTc2Yg==".equals(sig), "sign vector mismatch: " + sig);

        // 2. mock server
        AtomicReference<String> capturedAuth = new AtomicReference<>();
        AtomicReference<String> capturedTenant = new AtomicReference<>();
        AtomicReference<String> capturedBody = new AtomicReference<>();
        AtomicReference<String> capturedPath = new AtomicReference<>();
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", exchange -> {
            capturedPath.set(exchange.getRequestURI().getPath());
            capturedAuth.set(exchange.getRequestHeaders().getFirst("Authorization"));
            capturedTenant.set(exchange.getRequestHeaders().getFirst("X-Tenant-Id"));
            capturedBody.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            String path = exchange.getRequestURI().getPath();
            String resp;
            if (path.equals("/admin/alert/rule/list")) resp = "{\"code\":200,\"data\":{\"id\":1}}";
            else if (path.equals("/open/country/list")) resp = "{\"code\":200,\"data\":[{\"code\":\"CN\"}]}";
            else resp = "{\"code\":406,\"msg\":\"bad\",\"data\":null}";
            byte[] bytes = resp.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) { os.write(bytes); }
        });
        server.start();
        String base = "http://127.0.0.1:" + server.getAddress().getPort();
        try {
            HottolClient client = new HottolClient(base, base).key("test-key", "test-secret").tenantId("10001");
            Map<String, Object> params = new LinkedHashMap<>();
            params.put("pageNumber", 1);
            Map<String, Object> res = client.adminPost("/admin/alert/rule/list", params);
            check(((Number) res.get("code")).intValue() == 200, "admin code");
            check("/admin/alert/rule/list".equals(capturedPath.get()), "admin path");
            check("10001".equals(capturedTenant.get()), "tenant header");
            Map<String, Object> body = Json.parseObject(capturedBody.get());
            check("test-key".equals(body.get("key")), "key body");
            String bizStr = String.valueOf(body.get("bizContent"));
            Map<String, Object> biz = Json.parseObject(bizStr);
            check(((Number) biz.get("pageNumber")).intValue() == 1, "biz pageNumber");
            check(capturedAuth.get() != null && capturedAuth.get().equals(HottolClient.getSignature(biz, "test-secret")), "auth signature");

            client.openPost("/open/country/list", new LinkedHashMap<>());
            check("/open/country/list".equals(capturedPath.get()), "open path");

            HottolClient tokenClient = new HottolClient(base, base).token("app-token");
            try {
                tokenClient.openPost("/open/fail", new LinkedHashMap<>());
                throw new AssertionError("expected HottolError");
            } catch (HottolError err) {
                check(Integer.valueOf(406).equals(err.getApiCode()), "api code expected 406");
            }
            System.out.println("Java SDK tests passed");
        } finally {
            server.stop(0);
        }
    }
}
