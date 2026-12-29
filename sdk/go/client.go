package hottol

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

const (
	DefaultBaseURL   = "https://api.hottol.com/iam"
	DefaultGWBaseURL = "https://api.hottol.com/op"
)

type HottolError struct {
	Status  int
	Code    int
	Message string
	Body    any
}

func (e *HottolError) Error() string {
	if e.Message != "" {
		return e.Message
	}
	return fmt.Sprintf("hottol sdk error (status=%d, code=%d)", e.Status, e.Code)
}

type ClientOptions struct {
	BaseURL        string
	GWBaseURL      string
	Key            string
	Secret         string
	Token          string
	TenantID       string
	Timeout        time.Duration
	IgnoreAPIError bool
	HTTPClient     *http.Client
}

type Client struct {
	BaseURL        string
	GWBaseURL      string
	Key            string
	Secret         string
	Token          string
	TenantID       string
	Timeout        time.Duration
	IgnoreAPIError bool
	HTTPClient     *http.Client
}

func NewClient(opts ClientOptions) *Client {
	base := strings.TrimRight(opts.BaseURL, "/")
	if base == "" {
		base = DefaultBaseURL
	}
	gw := strings.TrimRight(opts.GWBaseURL, "/")
	if gw == "" {
		gw = DefaultGWBaseURL
	}
	timeout := opts.Timeout
	if timeout <= 0 {
		timeout = 30 * time.Second
	}
	hc := opts.HTTPClient
	if hc == nil {
		hc = &http.Client{Timeout: timeout}
	}
	return &Client{
		BaseURL:        base,
		GWBaseURL:      gw,
		Key:            opts.Key,
		Secret:         opts.Secret,
		Token:          opts.Token,
		TenantID:       opts.TenantID,
		Timeout:        timeout,
		IgnoreAPIError: opts.IgnoreAPIError,
		HTTPClient:     hc,
	}
}

func (c *Client) SetToken(token string) *Client       { c.Token = token; return c }
func (c *Client) SetTenantID(tenantID string) *Client { c.TenantID = tenantID; return c }
func (c *Client) SetCredentials(key, secret string) *Client {
	c.Key = key
	c.Secret = secret
	return c
}

func (c *Client) Sign(data map[string]any) string { return GetSignature(data, c.Secret) }

func (c *Client) headers(extra map[string]string) map[string]string {
	h := map[string]string{"Content-Type": "application/json"}
	for k, v := range extra {
		h[k] = v
	}
	if c.TenantID != "" {
		h["X-Tenant-Id"] = c.TenantID
	}
	return h
}

func buildURL(base, path string) string {
	if strings.HasPrefix(path, "http://") || strings.HasPrefix(path, "https://") {
		return path
	}
	if !strings.HasPrefix(path, "/") {
		path = "/" + path
	}
	return base + path
}

func newNonce() string {
	buf := make([]byte, 16)
	if _, err := rand.Read(buf); err == nil {
		return hex.EncodeToString(buf)
	}
	return fmt.Sprintf("%d", time.Now().UnixNano())
}

func (c *Client) doJSON(ctx context.Context, method, url string, headers map[string]string, payload any) (map[string]any, error) {
	var bodyReader io.Reader
	if payload != nil {
		buf, err := json.Marshal(payload)
		if err != nil {
			return nil, &HottolError{Message: err.Error()}
		}
		bodyReader = bytes.NewReader(buf)
	}
	req, err := http.NewRequestWithContext(ctx, method, url, bodyReader)
	if err != nil {
		return nil, &HottolError{Message: err.Error()}
	}
	for k, v := range headers {
		req.Header.Set(k, v)
	}
	resp, err := c.HTTPClient.Do(req)
	if err != nil {
		return nil, &HottolError{Message: err.Error()}
	}
	defer resp.Body.Close()
	raw, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, &HottolError{Status: resp.StatusCode, Message: err.Error()}
	}
	var data map[string]any
	dec := json.NewDecoder(bytes.NewReader(raw))
	dec.UseNumber()
	if len(bytes.TrimSpace(raw)) > 0 {
		if err := dec.Decode(&data); err != nil {
			data = map[string]any{"raw": string(raw)}
		}
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		msg := fmt.Sprintf("HTTP %d", resp.StatusCode)
		if data != nil {
			if m, ok := data["msg"].(string); ok && m != "" {
				msg = m
			}
		}
		return nil, &HottolError{Status: resp.StatusCode, Message: msg, Body: data}
	}
	if !c.IgnoreAPIError && data != nil {
		if codeNum, countOK := numberValue(data["code"]); countOK && codeNum != 200 {
			msg := fmt.Sprintf("API error %d", codeNum)
			if m, ok := data["msg"].(string); ok && m != "" {
				msg = m
			}
			return nil, &HottolError{Status: resp.StatusCode, Code: codeNum, Message: msg, Body: data}
		}
	}
	return data, nil
}

func numberValue(v any) (int, bool) {
	switch t := v.(type) {
	case json.Number:
		i, err := t.Int64()
		if err != nil {
			return 0, false
		}
		return int(i), true
	case float64:
		return int(t), true
	case int:
		return t, true
	default:
		return 0, false
	}
}

// AdminPost 管理面 /admin/*：{key, bizContent=JSON(参数+timestamp+nonce)} + Authorization HMAC。
func (c *Client) AdminPost(path string, params map[string]any) (map[string]any, error) {
	return c.AdminPostContext(context.Background(), path, params)
}

func (c *Client) AdminPostContext(ctx context.Context, path string, params map[string]any) (map[string]any, error) {
	if c.Key == "" || c.Secret == "" {
		return nil, &HottolError{Message: "key and secret are required for AdminPost"}
	}
	biz := make(map[string]any, len(params)+2)
	for k, v := range params {
		biz[k] = v
	}
	if len(biz) == 0 {
		return nil, &HottolError{Message: "params cannot be empty"}
	}
	biz["timestamp"] = time.Now().Unix()
	biz["nonce"] = newNonce()
	sign := GetSignature(biz, c.Secret)
	bizJSON, err := json.Marshal(biz)
	if err != nil {
		return nil, &HottolError{Message: err.Error()}
	}
	payload := map[string]any{"key": c.Key, "bizContent": string(bizJSON)}
	headers := c.headers(map[string]string{"Authorization": sign})
	return c.doJSON(ctx, http.MethodPost, buildURL(c.BaseURL, path), headers, payload)
}

// OpenPost 开放网关 /op/open/* 公开接口。
func (c *Client) OpenPost(path string, params map[string]any) (map[string]any, error) {
	return c.OpenPostContext(context.Background(), path, params)
}

func (c *Client) OpenPostContext(ctx context.Context, path string, params map[string]any) (map[string]any, error) {
	if params == nil {
		params = map[string]any{}
	}
	return c.doJSON(ctx, http.MethodPost, buildURL(c.GWBaseURL, path), c.headers(nil), params)
}

// Post 业务接口（AppToken 登录态）。
func (c *Client) Post(path string, params map[string]any) (map[string]any, error) {
	return c.PostContext(context.Background(), path, params)
}

func (c *Client) PostContext(ctx context.Context, path string, params map[string]any) (map[string]any, error) {
	if params == nil {
		params = map[string]any{}
	}
	extra := map[string]string{}
	if c.Token != "" {
		extra["Authorization"] = "AppToken " + c.Token
	}
	return c.doJSON(ctx, http.MethodPost, buildURL(c.BaseURL, path), c.headers(extra), params)
}

// 常用便捷方法
func (c *Client) GetLanguages() (map[string]any, error) {
	return c.OpenPost("/open/language/list", nil)
}
func (c *Client) GetCountries() (map[string]any, error) {
	return c.OpenPost("/open/country/list", nil)
}
func (c *Client) GetCurrencies() (map[string]any, error) {
	return c.OpenPost("/open/currency/list", nil)
}
func (c *Client) GetCurrentUser() (map[string]any, error) {
	return c.Post("/system/user/current", nil)
}
func (c *Client) GetUserMenu() (map[string]any, error) {
	return c.Post("/system/user/menu/list", nil)
}
func (c *Client) SendSMS(params map[string]any) (map[string]any, error) {
	return c.Post("/merchant/sms/send", params)
}
func (c *Client) SendEmail(params map[string]any) (map[string]any, error) {
	return c.Post("/merchant/ses/send", params)
}
