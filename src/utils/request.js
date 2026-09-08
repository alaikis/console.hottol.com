import axios from 'axios';

const isDev = import.meta.env.DEV;
const ssoUrl = import.meta.env.VITE_SSO_URL || "https://graph.hottol.com/sign";
const apiUrl = false
    ? "http://127.0.0.1:6688"
    : (import.meta.env.VITE_API_URL || "https://api.hottol.com/iam");
const GWAPIUrl = import.meta.env.VITE_GW_API_URL || "https://api.hottol.com/op";
const allowedOrigin = import.meta.env.VITE_APP_ORIGIN || "https://devhub.hottol.com";

export var BaseUrl = {
    SSO: ssoUrl,
    API: apiUrl
}
export var UploadProps = {
    action: apiUrl + '/system/upload',
    multiple: true,
    headers: {
        Authorization: 'AppToken ' + localStorage.getItem('appToken')
    }
}

function getSignUrl() {
    var queryParams= window.location.search
    var redirectPath = `${window.location.pathname}${queryParams ?? ''}`
    return `${ssoUrl}?redirectUrl=${encodeURI(redirectPath)}`
}

axios.interceptors.request.use(
    config => {
        let appToken = localStorage.getItem('appToken')
        let currPath = window.location.pathname
        if (!appToken && currPath!=='/sso') {
            window.location.href = getSignUrl()
        } else {
            if (appToken) {
                config.headers.Authorization = 'AppToken ' + appToken
            }
            if (config.data instanceof FormData) {
                delete config.headers['Content-Type']
            }
            return config
        }
    },
    err => {
        return Promise.reject(err)
    }
)

axios.interceptors.response.use(
    response => {
        let currPath = window.location.pathname
        if (response.data.code === 900 && currPath!=='/sso') {
            window.location.href = getSignUrl()
        } else {
            return response
        }
    }
)

const HttpPost = (url, params = null) => {
    var api = url;
    if (url.indexOf('http') === -1) {
        api = `${apiUrl}/${url}`
    }
    return axios.post(api, params)
}

const HttpPostBlob = (url, params = null) => {
    var api = url;
    if (url.indexOf('http') === -1) {
        api = `${apiUrl}/${url}`
    }
    return axios.post(api, params, { responseType: 'blob' })
}

const GWPost = (url, params = null) => {
    url = `${GWAPIUrl}${url}`
    return HttpPost(url, params)
}

const GWAPI = {
    getCountries: function (filter) {
        return GWPost("/open/country/list", filter)
    },
    getCurrencies: function (filter) {
        return GWPost("/open/currency/list", filter)
    },
    getLanguages: function (filter) {
        return GWPost("/open/language/list", filter)
    },
    getUnits: function (filter) {
        return GWPost("/open/unit/list", filter)
    }
}

export default HttpPost
export {GWAPI, HttpPostBlob}
