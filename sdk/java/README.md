# HOTTOL Open SDK — Java

零依赖 SDK（JDK 17+，`HttpURLConnection` + 内置轻量 JSON）。

```bash
javac -encoding UTF-8 --add-modules jdk.httpserver \
  -d out \
  src/main/java/com/hottol/sdk/*.java \
  src/test/java/com/hottol/sdk/HottolClientTest.java
java --add-modules jdk.httpserver -cp out com.hottol.sdk.HottolClientTest
```

```java
HottolClient client = new HottolClient()
    .key("YOUR_KEY", "YOUR_SECRET")
    .tenantId("10001");
Map<String, Object> res = client.adminPost("/admin/alert/rule/list", Map.of("pageNumber", 1));
Map<String, Object> langs = client.getLanguages();
```

Maven 坐标：`com.hottol:hottol-open-sdk:1.0.0`（`pom.xml`）。
