const express = require('express');
const app = express();
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();
const port = process.env.PORT || 9000;


const cartRoutes = require("./routes/cart");
const checkoutRoutes = require("./routes/checkout");
const adminRoutes = require("./routes/admin");


const allowedOrigins = [
    'http://localhost:3000',
    'https://uniblox-a.vercel.app/',
];

function corsOriginDelegate(origin, callback) {
    // Allow requests with no origin (mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
    return callback(new Error(msg), false);
}

const corsOptions = {
    origin: corsOriginDelegate,
    credentials: true, // allow cookies/credentials
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-User-Id'],
};

// CORS (incl. preflight)
app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: "5mb" }));


// Routes
app.use("/cart", cartRoutes);
app.use("/", checkoutRoutes);
app.use("/admin", adminRoutes);

// Centralized error handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || "Internal error" });
});

app.listen(port, () => {
    console.log(`Listening on port ${port}`);
});
