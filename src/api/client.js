export function createHttpClient({ baseURL = '', request } = {}) {
  if (typeof request === 'function') {
    return {
      post: (url, query) => request({ method: 'POST', url: `${baseURL}${appendQuery(url, query)}`, query })
    };
  }

  return {
    async post(url, query) {
      const response = await fetch(`${baseURL}${appendQuery(url, query)}`, {
        method: 'POST'
      });

      if (!response.ok) {
        throw new Error(`请求失败：${response.status}`);
      }

      return response.json();
    }
  };
}

function appendQuery(url, query = {}) {
  const params = new URLSearchParams();
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value == null || value === '') return;
    params.set(key, value);
  });
  const queryString = params.toString();
  if (!queryString) return url;
  return `${url}${url.includes('?') ? '&' : '?'}${queryString}`;
}
