(() => {
  const server = "https://fabriccolor-access.fabriccolor-gzx5418.workers.dev";
  const panel = document.querySelector("#download-panel");
  if (location.protocol !== "https:" || server.includes("REPLACE_")) {
    panel.remove();
    return;
  }
  const key = document.querySelector("#download-key");
  const status = document.querySelector("#download-status");
  const submit = panel.querySelector('[type="submit"]');
  let pending;
  for (const button of document.querySelectorAll("[data-download]")) {
    button.disabled = false;
    button.textContent = "下载轻量版 ↓";
    button.onclick = () => {
      status.textContent = "";
      panel.showModal();
      key.focus();
    };
  }
  document.querySelector("#download-close").onclick = () => panel.close();
  panel.onclose = () => { pending?.abort(); key.value = ""; };
  panel.querySelector("form").onsubmit = async event => {
    event.preventDefault();
    submit.disabled = true;
    status.textContent = "正在核对授权…";
    pending = new AbortController();
    const timer = setTimeout(() => pending.abort(), 15000);
    try {
      const response = await fetch(server + "/ticket", {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({key:key.value.trim()}), signal:pending.signal,
        referrerPolicy:"no-referrer", redirect:"error"
      });
      if (response.status === 403) {
        status.textContent = "密钥无效、已过期或下载次数已用完。";
        return;
      }
      if (!response.ok) throw Error();
      const {ticket} = await response.json();
      if (!/^[a-f0-9]{64}$/.test(ticket)) throw Error();
      if (!panel.open) return;
      key.value = "";
      status.textContent = "验证通过，请在浏览器中查看下载。";
      location.assign(server + "/download/" + ticket);
    } catch {
      status.textContent = "暂时无法连接授权服务，请稍后重试。";
    } finally {
      clearTimeout(timer);
      submit.disabled = false;
    }
  };
})();
