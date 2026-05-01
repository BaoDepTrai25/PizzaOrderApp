module.exports = function isAdmin(req, res, next) {
  if (req.user?.role !== "admin")
    return res.status(403).json({ error: "Forbidden — chỉ admin mới được phép" });
  next();
};
