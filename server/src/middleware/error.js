export const notFound = (req, res) =>
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });

export const errorHandler = (err, req, res, next) => {
  if (err.name === 'VersionError') return res.status(409).json({ message: 'Incident changed, reload and retry' });
  let status = err.status || 500;
  if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;
  if (err.code === 11000) status = 409;

  if (status === 500) console.error(err);
  const message = status === 500 ? 'Something went wrong'
    : status === 409 ? 'That record already exists'
    : err.message;

  res.status(status).json({ message });
};
