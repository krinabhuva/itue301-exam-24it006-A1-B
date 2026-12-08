function requestLogger(req, res, next) {
  const startedAt = Date.now();
  const requestPath = req.path;

  res.on('finish', () => {
    const elapsedTime = Date.now() - startedAt;
    console.log(
      `${new Date().toISOString()} ${req.method} ${requestPath} ${res.statusCode} ${elapsedTime}ms`,
    );
  });

  next();
}

module.exports = requestLogger;
