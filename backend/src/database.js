const mysql2 = require('mysql2/promise');

const pool = mysql2.createPool({
    host : "127.0.0.1",
    port : 3306,
    user : "root",
    password : "",
    database : "tienda-gym",
    waitForConnections : true,
    connectionLimit : 10,
    decimalNumbers : true
});

// comprobamos la conexión a la base de datos
async function probarConexion() {
    const connection = await pool.getConnection();
    console.log("Conexión a la base de datos establecida correctamente");
    connection.release();
}
probarConexion().catch(error => {
    console.error("Error al conectar a la base de datos:", error.message || error.code);
});

module.exports = pool;