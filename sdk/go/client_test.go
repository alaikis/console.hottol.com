package hottol

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestGetSignatureCrossLanguageVector(t *testing.T) {
	data := map[string]any{
		"b": "2",
		"a": map[string]any{"y": 1, "x": []any{true, "hi"}},
	}
	got := GetSignature(data, "test-secret")
	want := "MWIxZmZmODE5YTg1M2EzZWY5NGU5YTc4YTkwNGViYzA1M2M3MjEzNjFlZTdhMjFjMTc0NGQ2YzkwODA0OTc2Yg=="
	if got != want {
		t.Fatalf("signature mismatch: got %s want %s", got, want)
	}
}

func TestAdminPostAndOpenPost(t *testing.T) {
	var adminBody map[string]any
	var adminAuth, adminTenant string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		raw, _ := io.ReadAll(r.Body)
		switch r.URL.Path {
		case "/admin/alert/rule/list":
			adminAuth = r.Header.Get("Authorization")
			adminTenant = r.Header.Get("X-Tenant-Id")
			_ = json.Unmarshal(raw, &adminBody)
			_, _ = w.Write([]byte(`{"code":200,"data":{"id":1}}`))
		case "/open/language/list":
			_, _ = w.Write([]byte(`{"code":200,"data":[{"code":"zh-CN"}]}`))
		default:
			http.NotFound(w, r)
		}
	}))
	defer srv.Close()

	client := NewClient(ClientOptions{BaseURL: srv.URL, GWBaseURL: srv.URL, Key: "test-key", Secret: "test-secret", TenantID: "10001"})
	res, err := client.AdminPost("/admin/alert/rule/list", map[string]any{"pageNumber": 1})
	if err != nil {
		t.Fatalf("admin post error: %v", err)
	}
	if res["code"].(json.Number).String() != "200" {
		t.Fatalf("unexpected code: %v", res["code"])
	}
	if adminBody["key"] != "test-key" || adminTenant != "10001" {
		t.Fatalf("unexpected request body/header: %v / %s", adminBody, adminTenant)
	}
	bizStr, _ := adminBody["bizContent"].(string)
	var biz map[string]any
	dec := json.NewDecoder(strings.NewReader(bizStr))
	dec.UseNumber()
	_ = dec.Decode(&biz)
	if biz["pageNumber"].(json.Number).String() != "1" || biz["timestamp"] == nil || biz["nonce"] == "" {
		t.Fatalf("unexpected bizContent: %v", biz)
	}
	if adminAuth != GetSignature(biz, "test-secret") {
		t.Fatalf("authorization signature mismatch")
	}

	langs, err := client.GetLanguages()
	if err != nil {
		t.Fatalf("open post error: %v", err)
	}
	if langs["code"].(json.Number).String() != "200" {
		t.Fatalf("unexpected languages: %v", langs)
	}
}

func TestErrorThrownOnBusinessCode(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte(`{"code":406,"msg":"bad","data":null}`))
	}))
	defer srv.Close()
	client := NewClient(ClientOptions{BaseURL: srv.URL, GWBaseURL: srv.URL})
	_, err := client.OpenPost("/open/country/list", nil)
	if err == nil {
		t.Fatalf("expected HottolError")
	}
	he, ok := err.(*HottolError)
	if !ok || he.Code != 406 {
		t.Fatalf("expected code 406, got %#v", err)
	}
}

func TestPostUsesAppToken(t *testing.T) {
	var auth string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		auth = r.Header.Get("Authorization")
		if !strings.HasPrefix(r.URL.Path, "/system/user/current") {
			http.NotFound(w, r)
			return
		}
		_, _ = w.Write([]byte(`{"code":200,"data":{}}`))
	}))
	defer srv.Close()
	client := NewClient(ClientOptions{BaseURL: srv.URL, Token: "app-token"})
	if _, err := client.GetCurrentUser(); err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if auth != "AppToken app-token" {
		t.Fatalf("unexpected auth header: %s", auth)
	}
}
