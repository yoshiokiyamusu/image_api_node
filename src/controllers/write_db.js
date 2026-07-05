require('dotenv').config();
var FormData = require('form-data');
const fetch = require('node-fetch');

const { validationResult } = require('express-validator/check');

//const Book = require('../models/write_db.js');
const mysqlConnection = require('../database.js');
const isAuth = require('../middleware/is-auth'); //para ponerle restriccion de tocken a las funciones

//npm packages for pics
const fs = require('fs');
const path = require('path');
const { upload, s3 } = require('../libs/multer');

const API_KEY_OPENAI = process.env.API_KEY_OPENAI;

// POST agregar nuevo estado a la orden de servicio
exports.post_os_status = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error('Validation fallo.');
    error.statusCode = 422;
    error.data = errors.array();
    throw error;
  }

  //parametros, values to insert
  const orden_servicio = req.body.orden;
  const status = req.body.status;
  const usuario = req.body.usuario;

  $var_sql =
    'INSERT INTO status_orden_servicio (orden_servicio, status, usuario) ';
  $var_sql +=
    "VALUES ('" + orden_servicio + "','" + status + "','" + usuario + "') ";
  //console.log($var_sql);

  mysqlConnection.query($var_sql, (err, rows, fields) => {
    if (!err) {
      res
        .status(201)
        .json({ message_post: 'Información guardada', userId: usuario });
      //res.json(rows);
    } else {
      console.log(err);
    }
  });
}; //END function

// POST agregar datos de imagen
exports.post_os_image = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error('Validation fallo.');
    error.statusCode = 422;
    error.data = errors.array();
    throw error;
  }

  //parametros, values to insert
  const orden_servicio = req.body.os;
  const nombre = req.body.nombre;
  const url = req.body.url;
  const estado = req.body.estado;
  const descripcion = req.body.descripcion;

  $var_sql =
    'INSERT INTO tb_imagen (orden_servicio, nombre, url, estado, descripcion)';
  $var_sql +=
    " VALUES ('" +
    orden_servicio +
    "','" +
    nombre +
    "','" +
    url +
    "','" +
    estado +
    "','" +
    descripcion +
    "') ";
  //console.log($var_sql);

  mysqlConnection.query($var_sql, (err, rows, fields) => {
    if (!err) {
      res.status(201).json({
        message_post: 'Imagen guardada',
        orden_servicio: orden_servicio,
        nombre: nombre,
      });
      //res.json(rows);
    } else {
      console.log(err);
    }
  });
}; //END function

// POST comentarios de proveedor, en base a cierta orden
exports.post_comment_proveedor = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error('Validation fallo.');
    error.statusCode = 422;
    error.data = errors.array();
    throw error;
  }
  //parametros, values to insert
  const nombre_mov = 'comentario';
  const orden = req.body.orden;
  const sku = '-';
  const cantidad = 0;
  const descripcion_mov = 'comentario orden servicio taller';
  const comentario = req.body.comentario;
  const usuario = req.body.usuario;
  const estado = '';

  $var_sql =
    'INSERT INTO tb_temp_movimiento (nombre_mov, orden, sku, cantidad, descripcion_mov, comentario, usuario, estado) ';
  $var_sql +=
    "VALUES ('" +
    nombre_mov +
    "'," +
    mysqlConnection.escape(orden) +
    ",'" +
    sku +
    "'," +
    cantidad +
    ",'" +
    descripcion_mov +
    "'," +
    mysqlConnection.escape(comentario) +
    ',' +
    mysqlConnection.escape(usuario) +
    ",'" +
    estado +
    "') ";
  //console.log($var_sql);

  mysqlConnection.query($var_sql, (err, rows, fields) => {
    if (!err) {
      res
        .status(201)
        .json({ message_post: 'Información guardada', userId: usuario });
      //res.json(rows);
    } else {
      console.log(err);
    }
  });
};

// UPDATE comentario estado
exports.post_comment_inactivo_os = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error('Validation fallo.');
    error.statusCode = 422;
    error.data = errors.array();
    throw error;
  }

  const nombre_mov = 'comentario';
  const orden = req.body.orden;
  const sku = '-';
  const cantidad = 0;
  const descripcion_mov = 'comentario orden servicio taller';
  const comentario = req.body.comentario;
  const usuario = req.body.usuario;

  $var_sql = "UPDATE tb_temp_movimiento SET estado = 'no_activo' ";
  $var_sql += " WHERE descripcion_mov = 'comentario orden servicio taller' ";
  $var_sql += " AND orden = '" + orden + "' ";
  $var_sql += " AND comentario = '" + comentario + "' ";
  $var_sql += " AND usuario = '" + usuario + "' ";

  //console.log($var_sql);

  mysqlConnection.query($var_sql, (err, rows, fields) => {
    if (!err) {
      res
        .status(201)
        .json({ message_post: 'Comentario inactivo', userId: usuario });
      //res.json(rows);
    } else {
      console.log(err);
    }
  });
};

// GET todos los comentarios de una orden de servicio
exports.createPost2 = (req, res, next) => {
  console.log(req.body);
  //console.log(Object.entries(req.body));
  //for (var [key, value] of Object.entries(req.body[0].title)) {
  //  console.log(key + ' ' + value);
  //}
  for (var i = 0; i < req.body.length; i++) {
    const title = req.body[i].title;
    const content = req.body[i].content;

    $var_sql =
      "INSERT INTO books (title,content ) VALUES ('" +
      title +
      "','" +
      content +
      "') ";

    console.log($var_sql);
  }

  res.status(201).json({
    message: 'msg',
    post: {
      _id: new Date().toISOString(),
      title: title,
      content: content,
    },
  });
  /*
  mysqlConnection.query($var_sql, (err, rows, fields) => {
    if (!err) {
      res.json(rows);
    } else {
      console.log(err);
    }
  });*/
};

exports.ejemplo = (req, res, next) => {
  /* 
      const errors = validationResult(req);
     if (!errors.isEmpty()) {
       const error = new Error('Validation failed, entered data is incorrect.');
       error.statusCode = 422;
       throw error;
     }
     */
  const title = req.body.title;
  const content = req.body.content;
  const imageUrl = 'images/duck.jpg';
  const creator = 'Yoshio';
  //validation
  if (title.length < 3) {
    return res.status(422).json({
      message: 'Validation failed, yoyo pocos caracteres en campo titulo.',
    });
    console.log('mensaje de error: titulo tiene menos de 30 caracteres');
  }
  //Insert into Mysql
  const book = new Book(null, title, content, imageUrl, creator);
  console.log(book);

  book
    .save()
    .then(() => {
      //res.redirect('/');
    })
    .catch((err) => console.log(err));

  // Create post in db
  res.status(201).json({
    message: 'Post created successfully!',
    post: {
      _id: new Date().toISOString(),
      title: title,
      content: content,
      creator: { name: 'Yoshio' },
      createdAt: new Date(),
    },
  });
};

//POST upload fotos de archivos
exports.uploadFile = async (req, res, next) => {
  //const token = localStorage.getItem('token');

  for (var i = 0; i < req.files.length; i++) {
    // Saving the Image URL in Database
    //Insert into Mysql tb_imagen
    const orden_servicio = req.body.os;
    const nombre = req.body.nombre_pic;
    const url = req.files[i].location;
    const estado = '1';
    const descripcion = req.body.descripcion;

    $var_sql =
      'INSERT INTO tb_imagen (orden_servicio, nombre, url, estado, descripcion)';
    $var_sql +=
      ' VALUES (' +
      mysqlConnection.escape(orden_servicio) +
      ",'" +
      nombre +
      "','" +
      url +
      "','" +
      estado +
      "','" +
      descripcion +
      "') ";
    console.log($var_sql);

    mysqlConnection.query($var_sql, (err, rows, fields) => {
      if (!err) {
        /* res.status(201).json({
          message_post: "Imagen guardada",
          orden_servicio: orden_servicio,
          nombre: nombre,
        });
       */
      } else {
        console.log(err);
      }
    });
  } //END Loop
  // Redirect to the initial page
  res.status(200).json({
    success: true,
    mensaje: 'Se recepciono el archivo exitosamente',
  });
};

//POST upload fotos de archivos - Color Pic
exports.colorPic = async (req, res, next) => {
  //const token = localStorage.getItem('token');
  // These values will be the same for all files, move them outside the loop
  const estado = '1';

  for (var i = 0; i < req.files.length; i++) {
    //Insert into Mysql color table: Only url will dinamically change through loop
    const nombre = req.body.nombre;
    const descripcion = req.body.descripcion;
    const url = req.files[i].location;
    const usuario = req.body.usuario;

    $var_sql =
      'INSERT INTO color (nombre, descripcion, img_url, estado, usuario )';
    $var_sql +=
      ' VALUES (' +
      mysqlConnection.escape(nombre) +
      ',' +
      mysqlConnection.escape(descripcion) +
      ",'" +
      url +
      "','" +
      estado +
      "','" +
      usuario +
      "') ";
    //console.log($var_sql);

    mysqlConnection.query($var_sql, (err, rows, fields) => {
      if (!err) {
      } else {
        console.log(err);
      }
    });
  } //END Loop
  // Redirect to the initial page
  res.status(201).json({
    success: true,
    mensaje: 'Se recepciono el archivo exitosamente',
  });
};

// POST poblar tabla orden_despacho
exports.post_woo_orden_despacho = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error('Validation fallo.');
    error.statusCode = 422;
    error.data = errors.array();
    throw error;
  }

  //parametros, values to insert
  const cod_orden_despacho = req.body.cod_orden_despacho;
  const fecha_creacion = req.body.fecha_creacion;
  const fecha_despacho = req.body.fecha_despacho;
  const tipo_despacho = 'cliente_pedido';
  const nombre_cliente = req.body.nombre_cliente;
  const nota_pedido = req.body.nota_pedido;
  const detalles = '-';
  const status = 'por_despachar';

  $var_sql =
    'INSERT INTO orden_despacho (cod_orden_despacho, fecha_creacion, fecha_despacho, tipo_despacho, nombre_cliente, nota_pedido, detalles, status) ';
  $var_sql +=
    "VALUES ('" +
    cod_orden_despacho +
    "','" +
    fecha_creacion +
    "','" +
    fecha_despacho +
    "','" +
    tipo_despacho +
    "','" +
    nombre_cliente +
    "','" +
    nota_pedido +
    "','" +
    detalles +
    "','" +
    status +
    "') ";
  //console.log($var_sql);

  mysqlConnection.query($var_sql, (err, rows, fields) => {
    if (!err) {
      res.status(201).json({
        message_post: 'Información guardada',
        order_despacho: cod_orden_despacho,
      });
      //res.json(rows);
    } else {
      console.log(err);
    }
  });
}; //END function

// POST poblar tabla orden_despacho_sku
exports.post_woo_orden_despacho_sku = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error('Validation fallo.');
    error.statusCode = 422;
    error.data = errors.array();
    throw error;
  }

  //parametros, values to insert
  const cod_orden_despacho = req.body.cod_orden_despacho;
  const sku = req.body.sku;
  const cantidad = req.body.cantidad;

  $var_sql =
    'INSERT INTO orden_despacho_sku (cod_orden_despacho, sku, cantidad) ';
  $var_sql +=
    "VALUES ('" + cod_orden_despacho + "','" + sku + "','" + cantidad + "') ";
  //console.log($var_sql);

  mysqlConnection.query($var_sql, (err, rows, fields) => {
    if (!err) {
      res.status(201).json({
        message_post: 'Información guardada',
        order_despacho: cod_orden_despacho,
      });
      //res.json(rows);
    } else {
      console.log(err);
    }
  });
}; //END function

// POST purchased sku from woocommerce ordeners
exports.post_woo_orden_sku = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error('Validation fallo.');
    error.statusCode = 422;
    error.data = errors.array();
    throw error;
  }

  //parametros, values to insert
  const orden_id = req.body.orden_id;
  const sku = req.body.sku_pack;
  const nombre_sku = req.body.sku_nombre;
  const talla = req.body.talla;
  const color = req.body.color;
  const cantidad = req.body.cantidad;
  const created_at = new Date().toISOString();

  $var_sql =
    'INSERT INTO woo_order_b2c_producto (orden_id, sku, nombre_sku, talla, color, cantidad) ';
  $var_sql +=
    "VALUES ('" +
    orden_id +
    "','" +
    sku +
    "','" +
    nombre_sku +
    "','" +
    talla +
    "','" +
    color +
    "','" +
    cantidad +
    "') ";
  //console.log($var_sql);

  mysqlConnection.query($var_sql, (err, rows, fields) => {
    if (!err) {
      res
        .status(201)
        .json({ message_post: 'Información guardada', orderId: orden_id });
      //res.json(rows);
    } else {
      console.log(err);
    }
  });
}; //END function

// POST purchased sku from woocommerce ordeners
exports.post_woo_orden = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error('Validation fallo.');
    error.statusCode = 422;
    error.data = errors.array();
    throw error;
  }

  //parametros, values to insert
  const orden_id = req.body.orden_id;
  const nombre_cliente = req.body.nombre_cliente;
  const fecha_orden = req.body.fecha_orden;
  const estado = req.body.estado;
  const created_at = new Date().toISOString();

  $var_sql =
    'INSERT INTO woo_order_b2c_cliente (orden_id, nombre_cliente, fecha_orden, estado) ';
  $var_sql +=
    "VALUES ('" +
    orden_id +
    "','" +
    nombre_cliente +
    "','" +
    fecha_orden +
    "','" +
    estado +
    "') ";
  console.log($var_sql);

  mysqlConnection.query($var_sql, (err, rows, fields) => {
    if (!err) {
      res
        .status(201)
        .json({ message_post: 'Información guardada', orderId: orden_id });
      //res.json(rows);
    } else {
      console.log(err);
    }
  });
}; //END function

// POST test postHref, redireccionamiento 0 | vanilla JS
exports.post_href_0 = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error('Validation fallo.');
    error.statusCode = 422;
    error.data = errors.array();
    throw error;
  }
  //parametros, values to insert
  const os = 'OS_prueba';
  const nombre = req.body.nombre;
  const descripcion_pic = 'Ejemplo descripcion';

  var variable_http_end = 'http://localhost:3006';

  var token_v0 = req.headers['authorization'];
  var tokenv = token_v0.slice(7);
  //console.log(tokenv);

  if (nombre == 'yoshio') {
    /* Ejecutar Post api 1 */
    let todo = {
      os: os,
      nombre: nombre,
      descripcion: descripcion_pic,
    };

    fetch(variable_http_end + '/write/href1_image', {
      method: 'POST',
      body: JSON.stringify(todo),
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + tokenv,
      },
    })
      .then((response) => response.json())
      .then((result) => {
        console.log(result);
        console.log('Success:', result);
        res.status(201).json({
          message_post: 'Datos guardados input yoshio',
          nombre: nombre,
        });
      })
      .catch((error) => {
        console.error('Error:', error);
      });
  } else {
    let todo = {
      codigo: 'ejemplo',
      categoria: 'cat_ejemplo',
      nombre: nombre,
      estado: 'activo',
    };
    fetch(variable_http_end + '/write/href2_supplier', {
      method: 'POST',
      body: JSON.stringify(todo),
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + tokenv,
      },
    })
      .then((response) => response.json())
      .then((result) => {
        console.log(result);
        console.log('Success:', result);
        res.status(201).json({
          message_post: 'Datos guardados input yoshio',
          nombre: nombre,
        });
      })
      .catch((error) => {
        console.error('Error:', error);
      });
  } //End Else
}; //END function

// POST test postHref, redireccionamiento 1 | Tabla:tb_imagen
exports.post_href_1 = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const error = new Error('Validation fallo.');
    error.statusCode = 422;
    error.data = errors.array();
    throw error;
  }

  //parametros, values to insert
  const orden_servicio = 'prueba href';
  const nombre = req.body.nombre;
  const url = 'prueba href';
  const estado = 'prueba href';
  const descripcion = 'prueba href';

  $var_sql =
    'INSERT INTO tb_imagen (orden_servicio, nombre, url, estado, descripcion)';
  $var_sql +=
    " VALUES ('" +
    orden_servicio +
    "','" +
    nombre +
    "','" +
    url +
    "','" +
    estado +
    "','" +
    descripcion +
    "') ";
  //console.log($var_sql);

  mysqlConnection.query($var_sql, (err, rows, fields) => {
    if (!err) {
      res.status(201).json({
        message_post: 'Datos guardados',
        nombre: nombre,
      });
      //res.json(rows);
    } else {
      console.log(err);
    }
  });
}; //END function

// POST test postHref, redireccionamiento 2 | Tabla:supplier
exports.post_href_2 = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error('Validation fallo.');
    error.statusCode = 422;
    error.data = errors.array();
    throw error;
  }

  //parametros, values to insert
  const codigo = 'prueba href';
  const categoria = 'prueba href';
  const nombre = req.body.nombre;
  const estado = 'prueba href';

  $var_sql = 'INSERT INTO supplier (codigo, categoria, nombre, estado)';
  $var_sql +=
    " VALUES ('" +
    codigo +
    "','" +
    categoria +
    "','" +
    nombre +
    "','" +
    estado +
    "') ";
  //console.log($var_sql);

  mysqlConnection.query($var_sql, (err, rows, fields) => {
    if (!err) {
      res.status(201).json({
        message_post: 'Datos guardados',
        nombre: nombre,
      });
      //res.json(rows);
    } else {
      console.log(err);
    }
  });
}; //END function

//POST upload images from Review Form
exports.fimareview_nopics = async (req, res, next) => {
  //const token = localStorage.getItem('token');

  //Insert into Mysql

  for (var i = 0; i < 1; i++) {
    const imgurl = '-';
    const star_score = req.body.star_score;
    const review_title = req.body.review_title;
    const review_descrip = req.body.review_descrip;
    const customer_name = req.body.customer_name;
    const customer_email = req.body.customer_email;
    const customer_ageRange = req.body.customer_ageRange;
    const product_size = req.body.product_size;
    const product_size_rate = req.body.product_size_rate;
    const BoxerValue = req.body.checkBoxerValue;
    const hipsterValue = req.body.hipsterValue;
    const highBriefValue = req.body.highBriefValue;
    const origen_fimaweb = req.body.origen_fimaweb;
    const created_at = new Date().toISOString().split('T')[0];

    $var_sql =
      'INSERT INTO fima_reviewform (star_score, review_title, review_descrip, customer_name, customer_email, customer_ageRange, product_size, product_size_rate, BoxerValue, hipsterValue, highBriefValue, imgurl, origen_fimaweb, created_at)';
    $var_sql +=
      ' VALUES (' +
      mysqlConnection.escape(star_score) +
      ',' +
      mysqlConnection.escape(review_title) +
      ',' +
      mysqlConnection.escape(review_descrip) +
      ',' +
      mysqlConnection.escape(customer_name) +
      ',' +
      mysqlConnection.escape(customer_email) +
      ',' +
      mysqlConnection.escape(customer_ageRange) +
      ',' +
      mysqlConnection.escape(product_size) +
      ',' +
      mysqlConnection.escape(product_size_rate) +
      ',' +
      mysqlConnection.escape(BoxerValue) +
      ',' +
      mysqlConnection.escape(hipsterValue) +
      ',' +
      mysqlConnection.escape(highBriefValue) +
      ',' +
      mysqlConnection.escape(imgurl) +
      ',' +
      mysqlConnection.escape(origen_fimaweb) +
      ',' +
      mysqlConnection.escape(created_at) +
      ')';

    mysqlConnection.query($var_sql, (err, rows, fields) => {
      if (!err) {
      } else {
        console.log(err);
      }
    });
  } //END LOOP
  // Redirect to the initial page
  res.status(201).json({
    success: true,
    mensaje: 'Se recepciono el archivo exitosamente',
  });
};

//POST upload images from Review Form
exports.fimareview = async (req, res, next) => {
  //const token = localStorage.getItem('token');
  //console.log(req.body);
  for (var i = 0; i < req.files.length; i++) {
    //Insert into Mysql

    const imgurl = req.files[i].location; //ponerle condicional
    const star_score = req.body.star_score;
    const review_title = req.body.review_title;
    const review_descrip = req.body.review_descrip;
    const customer_name = req.body.customer_name;
    const customer_email = req.body.customer_email;
    const customer_ageRange = req.body.customer_ageRange;
    const product_size = req.body.product_size;
    const product_size_rate = req.body.product_size_rate;
    const BoxerValue = req.body.checkBoxerValue;
    const hipsterValue = req.body.hipsterValue;
    const highBriefValue = req.body.highBriefValue;
    const origen_fimaweb = req.body.origen_fimaweb;
    const created_at = new Date().toISOString().split('T')[0];

    /*console.log(
      star_score,
      review_title,
      review_descrip,
      customer_name,
      customer_email,
      customer_ageRange,
      product_size,
      product_size_rate,
      BoxerValue,
      hipsterValue,
      highBriefValue,
      imgurl
    );*/

    $var_sql =
      'INSERT INTO fima_reviewform (star_score, review_title, review_descrip, customer_name, customer_email, customer_ageRange, product_size, product_size_rate, BoxerValue, hipsterValue, highBriefValue, imgurl, origen_fimaweb, created_at)';
    $var_sql +=
      ' VALUES (' +
      mysqlConnection.escape(star_score) +
      ',' +
      mysqlConnection.escape(review_title) +
      ',' +
      mysqlConnection.escape(review_descrip) +
      ',' +
      mysqlConnection.escape(customer_name) +
      ',' +
      mysqlConnection.escape(customer_email) +
      ',' +
      mysqlConnection.escape(customer_ageRange) +
      ',' +
      mysqlConnection.escape(product_size) +
      ',' +
      mysqlConnection.escape(product_size_rate) +
      ',' +
      mysqlConnection.escape(BoxerValue) +
      ',' +
      mysqlConnection.escape(hipsterValue) +
      ',' +
      mysqlConnection.escape(highBriefValue) +
      ',' +
      mysqlConnection.escape(imgurl) +
      ',' +
      mysqlConnection.escape(origen_fimaweb) +
      ',' +
      mysqlConnection.escape(created_at) +
      ')';

    mysqlConnection.query($var_sql, (err, rows, fields) => {
      if (!err) {
      } else {
        console.log(err);
      }
    });
  } //END Loop
  // Redirect to the initial page
  res.status(201).json({
    success: true,
    mensaje: 'Se recepciono el archivo exitosamente',
  });
};

//POST upload images from IA Test Js html simple web
exports.imgpic_test_ia = async (req, res, next) => {
  console.log(req.body);
  for (var i = 0; i < req.files.length; i++) {
    const imgurl = req.files[i].location; //ponerle condicional
    const category = 'testcategory';
    const description_user = req.body.review_descrip;
    const question = description_user;
    const created_at = new Date().toISOString().split('T')[0];

    console.log(imgurl);

    //Wait for Open AI response
    await getOpenAIResponse(question, imgurl)
      .then((response) => {
        const description_ai = response.choices[0].message.content;
        //SQL Insert Operation
        $var_sql =
          'INSERT INTO train_pic_ai (category, description_user, description_ai, imgurl, created_at)';
        $var_sql +=
          ' VALUES (' +
          mysqlConnection.escape(category) +
          ',' +
          mysqlConnection.escape(description_user) +
          ',' +
          mysqlConnection.escape(description_ai) +
          ',' +
          mysqlConnection.escape(imgurl) +
          ',' +
          mysqlConnection.escape(created_at) +
          ')';
        mysqlConnection.query($var_sql, (err, rows, fields) => {
          console.log($var_sql);
          if (!err) {
          } else {
            console.log(err);
          }
        });
      })
      .catch((error) => {
        console.error('Error fetching OpenAI response:', error);
      });
  } //END For Loop
  res.status(201).json({
    success: true,
    mensaje: 'Se recepciono el archivo exitosamente',
  });
};

async function getOpenAIResponse(prompt, imgurl) {
  const response = await fetch(`https://api.openai.com/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY_OPENAI}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',

      messages: [
        {
          role: 'user',
          //content: 'give a random example of programming language',
          content: [
            { type: 'text', text: prompt },
            {
              type: 'image_url',
              image_url: { url: imgurl },
            },
          ],
        },
      ],
      max_tokens: 20, // Set max_tokens here
    }),
  });

  const data = await response.json();
  return data;
}



//POST upload images from Gradio web app
exports.imgpic_test_1 = async (req, res, next) => {
  console.log(req.body);

  // Safety check to ensure files exist
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({
      success: false,
      mensaje: 'No se recibieron archivos',
    });
  }

  try {
    const category = 'Gradio App';
    const description_user = req.body.review_descrip || '';
    const description_ai = 'some_ai_description_placeholder'; // Fixed: Defined missing variable
    const created_at = new Date().toISOString().split('T')[0];

    // Using a regular loop, but you can track queries if needed.
    for (let i = 0; i < req.files.length; i++) {
      const imgurl = req.files[i].location; // Ponerle condicional si es necesario
      if (!imgurl) continue; 

      console.log(`Processing image URL: ${imgurl}`);

      // Fixed: Using standard JS variable names and Parameterized Query (safer than escape)
      const sql = `
        INSERT INTO train_pic_ai (category, description_user, description_ai, imgurl, created_at) 
        VALUES (?, ?, ?, ?, ?)
      `;
      
      const values = [category, description_user, description_ai, imgurl, created_at];

      mysqlConnection.query(sql, values, (err, rows, fields) => {
        if (err) {
          console.error('Database insertion error:', err);
          // Note: Because this callback is async, it logs the error but won't stop the loop.
        } else {
          console.log(`Successfully inserted row for image ${i + 1}`);
        }
      });
    }

    // Moved outside the loop, but keep in mind mysqlConnection.query is callback-based.
    // If you want to wait for ALL queries to finish perfectly before responding,
    // you should look into wrapping mysql queries in Promises (util.promisify) and using Promise.all().
    return res.status(201).json({
      success: true,
      mensaje: 'Se recepciono el archivo exitosamente',
    });

  } catch (error) {
    console.error('Server error:', error);
    return res.status(500).json({
      success: false,
      mensaje: 'Error interno del servidor',
    });
  }
};