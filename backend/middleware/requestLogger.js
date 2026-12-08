function requestLogger(req, res, next) {
  const startedAt = Date.now();

  res.on('finish', () => {
    const elapsedTime = Date.now() - startedAt;
    console.log(
      `${new Date().toISOString()} ${req.method} ${req.originalUrl} ${res.statusCode} ${elapsedTime}ms`,
    );
  });

  next();
}

module.exports = requestLogger;
