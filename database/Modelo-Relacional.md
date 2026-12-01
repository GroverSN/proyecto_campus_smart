CURSO (idCurso PK , titulo, descripcion, objetivo, imagen_portada, semestre_recomendado, estado, fecha_publicacion, fecha_modificacion)
MODULO (idModulo PK, titulo ,descripcion ,orden (posicion en Curso), idCurso FK)
LECCION (idLeccion (PK), titulo, descripcion, orden (posicion en Modulo), introduccion, idModulo FK )
ARCHIVO_LECCION(idArchivo (PK), titulo, descripcion, nombre_original, nombre_almacenado, url_archivo, tipo, tamano, orden, estado, fecha, idLeccion FK)

RECURSO_EDUCATIVO(idRecurso PK, titulo, descripcion (comentario), url_archivo, nombre_archivo, fecha, estado_revision, idUsuario, idCurso)

INSCRIPCION (idInscripcion PK, fecha_solicitud, fecha_aprobacion, estado, idUsuario FK , idCurso FK)

EVALUACION (idEvaluacion PK, titulo, tipo, instrucciones, tiempo_limite, puntaje_maximo, nota_minima, fecha_publicacion, idCurso FK)
PREGUNTA (idPregunta PK, enunciado, tipo_pregunta, respuesta, explicacion, idEvaluacion FK)
OPCION (idOpcion PK, texto, es_correcta, orden, estado, idPregunta FK)

USUARIO (idUsuario PK, nombres, apellido_paterno, apellido_materno, ci, correo, usuario, contraseña, telefono (op), foto_perfil (op), fecha_nac (op) ,estado)
ROL (idRol PK, nombre, descripcion (de sus responsabilidades), estado)
PERMISO (idPermiso PK, codigo, descripcion, modulo, estado)
PASSWORD_RESET_TOKEN (idToken PK, idUsuario FK, token_hash, expira_en, usado_en, creado_en)
TOKEN_REVOCADO (idRevocado PK, jti, idUsuario FK, expira_en, revocado_en)

GRUPO_ESTUDIO (idGrupo PK, nombre, descripcion, estado)

PUBLICACION (idPublicacion PK, descripcion (comentario), url_imagen, fecha, estado, idUsuario FK)
REACCION_P (idReaccion PK, tipo (like o dislike), fecha, idPublicacion FK, idUsuario FK)

PROGRESO (idProgreso PK, lecciones_completadas (number), total_lecciones, porcentaje, idUsuario FK, idCurso FK)
ACTIVIDAD_DIARIA (idRacha FK , fecha, idUsuario FK , idLeccion FK)

ROADMAP( idRuta PK, nombre, descripcion, fecha_generacion, fecha_inicio, fecha_fin, estado, idUsuario FK , idCurso FK, idEvaluacion FK (op))
DETALLE_RUTA (idDetalleRuta PK, orden, estado, obligatorio (boolean), idRuta FK ,idModulo FK , idLeccion FK)

SKILL (idSkill PK, nombre, categoria, estado, descripcion, )

RESPUESTA_IA (idRespuestaIA PK, tipo_respuesta, contenido, proveedor, fecha )
DOMINIO_SKILL (idDominioSkill PK, nivel_dominio, porcentaje, fecha, IdRespuestaIA, idUsuario FK)

< RELACIONES INTERMEDIAS >
USUARIO_CURSO ([idUsuario , idCurso] PK, rol (creador , colaborador) )
CURSO_SKILL_PREREQUISITO([idCurso , idSkill] PK ) . Un curso tiene skills prerequisitos
CURSO_SKILL_GENERA([idCurso , idSkill,idLeccion ] PK ) . Un curso genera skills
PREGUNTA_SKILL ([idPregunta , idSkill] PK )
SKILL_DOMINIOSKILL ([idSkill , idDominioSkill] PK )

USUARIO_ROL ([idUsuario , idRol] PK , fecha , idAsignador (op) FK)
ROL_PERMISO ([idRol , idPermiso] PK )

USUARIO_GRUPO([idUsuario , idGrupo] PK )
RESPUESTA_EVALUACION_USUARIO ([idRespuestaIA , idEvaluacion, idUsuario, fecha ] PK)
