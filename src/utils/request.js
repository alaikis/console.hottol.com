import axios from 'axios';

let ssoUrl = "https://graph.hottol.com/sign"
let apiUrl = "https://api.hottol.com/iam"
const GWAPIUrl = "https://api.hottol.com/op"
if (process.env.NODE_ENV==="development") {
    ssoUrl = 'http://htapi.appify.cn/home/sign';
    apiUrl = 'http://htapi.appify.cn';
}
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
axios.interceptors.request.use(
    config => {
        let appToken = localStorage.getItem('appToken')
        let currPath = window.location.pathname
        if (!appToken && currPath!=='/sso') {
            window.location.href = ssoUrl
        } else {
            if (appToken) {
                config.headers.Authorization = 'AppToken ' + appToken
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
            window.location.href = ssoUrl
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

const GWPost = (url, params = null) => {
    url = `${GWAPIUrl}${url}`
    return HttpPost(url, params)
}

const GWAPI = {
    getCountries: function (filter) {
        
    }
}

export default HttpPost
export {GWAPI}
