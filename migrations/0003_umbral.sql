-- La cuenta es la de UMBRAL: ARCANIA ya no guarda contraseñas.
ALTER TABLE users DROP COLUMN salt;
ALTER TABLE users DROP COLUMN pass;
ALTER TABLE users DROP COLUMN rec;
ALTER TABLE users ADD COLUMN link TEXT; -- identificador guardado también en UMBRAL (variable arcania.cuenta)
ALTER TABLE users ADD COLUMN mail TEXT; -- huella del correo, por si UMBRAL no devuelve la variable
CREATE UNIQUE INDEX users_link ON users(link);
CREATE UNIQUE INDEX users_mail ON users(mail);
ALTER TABLE sessions ADD COLUMN pt TEXT; -- pase de UMBRAL cifrado con la cookie del jugador
