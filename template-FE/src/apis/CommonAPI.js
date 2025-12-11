import axios from 'axios'

process.env.VUE_APP_STANDALONE_SINGLE_SPA == 'true'
  ? localStorage.setItem('id_token', process.env.VUE_APP_TKN)
  : console.log('STANDALONE_SINGLE_SPA FALSE')

export default {
  async getCommon(url, params, callback) {
    const token = localStorage.getItem('token')
    const request = await axios
      .get(process.env.VUE_APP_API_URL + `/api/common${url}${params}`, {
        headers: {
          Authorization: 'Bearer ' + token,
        },
      })
      .then((response) => {
        if (callback) {
          return callback(response, null)
        }
        return response
      })
      .catch((error) => {
        if (callback) {
          return callback(error.response, error)
        }
        return error
      })
    return request
  },

  async get(url, params, callback) {
    const token = localStorage.getItem('token')
    let config = {
      headers: {
        Authorization: 'Bearer ' + token,
      },
    }

    let detailUrl = process.env.VUE_APP_API_URL + url
    let finalParams = params

    if (params && typeof params === 'object' && params.params) {
      finalParams = params.params
    }

    if (finalParams && typeof finalParams === 'object') {
      const qs = new URLSearchParams()

      Object.keys(finalParams).forEach((key) => {
        const val = finalParams[key]
        if (val !== undefined && val !== null && val !== '') {
          qs.append(key, val)
        }
      })

      const qsString = qs.toString()
      if (qsString) {
        detailUrl += '?' + qsString
      }
    }

    return axios
      .get(detailUrl, { ...config, timeout: 30000 })
      .then((response) => (callback ? callback(response, null) : response))
      .catch((error) => (callback ? callback(error.response, error) : error))
  },

  async post(url, params, callback) {
    const token = localStorage.getItem('token')
    const request = await axios
      .post(process.env.VUE_APP_API_URL + `${url}`, params, {
        headers: {
          Authorization: 'Bearer ' + token,
        },
        timeout: 30000,
      })
      .then((response) => {
        if (callback) {
          return callback(response, null)
        }
        return response
      })
      .catch((error) => {
        if (callback) {
          return callback(error.response, error)
        }
        return error
      })
    return request
  },

  async put(url, id, params, callback) {
    const token = localStorage.getItem('token')
    let detailUrl
    if (id) {
      detailUrl = `${url}/${id}`
    } else {
      detailUrl = url
    }
    const request = await axios
      .put(process.env.VUE_APP_API_URL + `${detailUrl}`, params, {
        headers: {
          Authorization: 'Bearer ' + token,
        },
        timeout: 30000,
      })
      .then((response) => {
        if (callback) {
          return callback(response, null)
        }
        return response
      })
      .catch((error) => {
        if (callback) {
          return callback(error.response, error)
        }
        return error
      })
    return request
  },

  async delete(url, id, callback) {
    const token = localStorage.getItem('token')
    const request = await axios
      .delete(process.env.VUE_APP_API_URL + `${url}/delete/${id}`, {
        headers: {
          Authorization: 'Bearer ' + token,
        },
        timeout: 30000,
      })
      .then((response) => {
        if (callback) {
          return callback(response, null)
        }
        return response
      })
      .catch((error) => {
        if (callback) {
          return callback(error.response, error)
        }
        return error
      })
    return request
  },
}
