const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Las fotos se guardan en la carpeta pública del frontend, la misma que lee el catálogo
const CARPETA = path.join(__dirname, "../../frontend/public/imagenes");
fs.mkdirSync(CARPETA, { recursive: true });

const TIPOS = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => cb(null, CARPETA),
        filename: (req, file, cb) => {
            const ext = path.extname(file.originalname).toLowerCase();
            cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
        }
    }),
    limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
    fileFilter: (req, file, cb) => {
        if (TIPOS.includes(file.mimetype)) return cb(null, true);
        cb(new Error("La imagen debe ser JPG, PNG o WEBP"));
    }
});

// Responde en JSON si algo falla, como el resto de tu API
function subirImagen(req, res, next) {
    upload.single("imagen")(req, res, (err) => {
        if (err) {
            const mensaje = err.code === "LIMIT_FILE_SIZE"
                ? "La imagen no puede pesar más de 2 MB"
                : err.message;
            return res.status(400).json({ error: mensaje });
        }
        next();
    });
}

module.exports = { subirImagen };