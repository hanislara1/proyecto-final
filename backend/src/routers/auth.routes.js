const express = require("express");
const { verificarToken } = require("../middlewares/auth.middleware");
const { registro, login, perfil } = require("../controllers/auth.controller");

const router = express.Router();

router.post("/registro", registro);
router.get("/perfil", verificarToken, perfil);
router.post("/login", login);
module.exports = router;
