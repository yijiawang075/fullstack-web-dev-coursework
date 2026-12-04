 export const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: "Unauthorized: User not authenticated" });
        }

        if (allowedRoles.includes(req.user.role)) {
            next(); 
        } else {
            return res.status(403).json({ error: "Forbidden: You do not have permission" });
        }
    };
};