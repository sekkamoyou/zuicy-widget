async function isMissingCiderRoute(response, text) {
  if (response.status !== 404) return false;
  const body = (text ?? await response.clone().text()).trim();
  if (!body || /^not found$/i.test(body)) return true;

  try {
    const error = JSON.parse(body);
    const code = error?.error?.code ?? error?.code ?? error?.error;
    if (code === "ROUTE_NOT_FOUND" || code === "FST_ERR_NOT_FOUND") return true;
    return (code == null || code === "Not Found")
      && /^Route GET:\/api\/v2\/.* not found$/i.test(error?.message);
  } catch {
    return false;
  }
}
