function profileImageUrl(url) {
  if (!url) return void 0;
  if (url.startsWith("http")) return url;
  return url;
}
export {
  profileImageUrl
};
