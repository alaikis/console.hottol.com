package hottol

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"sort"
	"strings"
)

// SortObjectKeys 递归按 key 字典序排序 map（数组保持顺序，内部 map 递归排序）。
func SortObjectKeys(v any) any {
	switch t := v.(type) {
	case map[string]any:
		out := make(map[string]any, len(t))
		for k, val := range t {
			out[k] = SortObjectKeys(val)
		}
		return out
	case map[string]string:
		out := make(map[string]any, len(t))
		for k, val := range t {
			out[k] = val
		}
		return out
	case []any:
		out := make([]any, len(t))
		for i, val := range t {
			out[i] = SortObjectKeys(val)
		}
		return out
	default:
		return v
	}
}

func marshalCompact(v any) string {
	var b strings.Builder
	enc := json.NewEncoder(&b)
	enc.SetEscapeHTML(false)
	_ = enc.Encode(SortObjectKeys(v))
	return strings.TrimSuffix(b.String(), "\n")
}

// ToSignValue 与 JS SDK toSignValue 对齐：nil -> ""；对象/数组递归排序后 JSON；bool 小写。
func ToSignValue(v any) string {
	if v == nil {
		return ""
	}
	switch t := v.(type) {
	case bool:
		if t {
			return "true"
		}
		return "false"
	case string:
		return t
	case map[string]any, map[string]string, []any:
		return marshalCompact(t)
	default:
		return fmt.Sprint(t)
	}
}

// GetSignature 参数按 key 字典序 k=v&... → HMAC-SHA256(secret) → hex → base64。
func GetSignature(data map[string]any, secret string) string {
	keys := make([]string, 0, len(data))
	for k := range data {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	parts := make([]string, 0, len(keys))
	for _, k := range keys {
		parts = append(parts, k+"="+ToSignValue(data[k]))
	}
	raw := strings.Join(parts, "&")
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(raw))
	hexStr := hex.EncodeToString(mac.Sum(nil))
	return base64.StdEncoding.EncodeToString([]byte(hexStr))
}

// VerifySignature 验签辅助。
func VerifySignature(data map[string]any, signature, secret string) bool {
	return hmac.Equal([]byte(GetSignature(data, secret)), []byte(signature))
}
