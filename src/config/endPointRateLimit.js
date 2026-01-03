module.exports = {
    "/login": {
        POST: { limit: 10, window: 60 },
    },
    "/reports": {
        GET: { limit: 30, window: 60 },
    },
};
