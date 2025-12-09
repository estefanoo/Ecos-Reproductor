
////////////////////////////////
// VARIABLES: elementos del DOM 
////////////////////////////////

//Contenedor dinamico donde se mostraran los albums y playlist
const contenedorDinamico = document.querySelector(".contenedor-dinamico");

// Menu que aparece a la izquieda: Inicio
const menuInicio = document.querySelector(".menu-inicio");
const menuFavorito = document.querySelector(".menu-favorito");

// Elementos para la reproduccion de musica
const btnPlayPause = document.querySelector("#btn-play-pause");
const audioMusica = document.querySelector("#audioMusica");
const btnPlayMusica = document.querySelector('.btn-musica-play');
const nombreCancionNavBar = document.querySelector('#nombre-cancion-span');

// Variable API 
const listAlbumsURL = "https://api.jamendo.com/v3.0/artists/albums/?client_id=74cee064&format=jsonpretty&limit=4";

// Variable para la Playlist en reproduccion
let cancionActualReproduccion ='';

// Vrariable para favoritos
let listaFavoritos = [];

//////////////////
// Funciones 
//////////////////

// Obtener datos de albums mediante la API que se encuentra en la variable listAlbumsURL.
function dataAlbums(){
    fetch(listAlbumsURL)
        .then(response => response.json())
        .then(data => {
            mostrarAlbums(data.results)
        })
        .catch(err => errorHtml(err))
}

// Mustra los albums obtenidos de la API en el DOM
// Creamos una lista con los albums y les agregamos un evento click a cada uno para obtener su playlist

function mostrarAlbums(listaAlbums) {
    contenedorDinamico.innerHTML = ""
    const contenedorAlbums = document.createElement('ul')
    contenedorAlbums.classList.add('contenedor-dinamico-albums')
    contenedorDinamico.append(contenedorAlbums)

    listaAlbums.forEach(albums => {
        const elemento = document.createElement('li')
        elemento.innerHTML += `
            <img src="${albums.image}" alt="album">
            <p>${albums.name}</p>
        `
        elemento.dataset.albumName = albums.name;

        contenedorAlbums.append(elemento)
    });  

    contenedorAlbums.addEventListener('click', dataAlbumYPlaylist)
}


// Obtener datos del album seleccionado y su playlist
// Mediante el evento click en cada album, obtenemos su nombre y hacemos una nueva peticion a la API para obtener su playlist


function dataAlbumYPlaylist(e) {
    const albumSeleccionado = e.target.closest('li'); 
    if (!albumSeleccionado) return;

    const nombreAlbum = albumSeleccionado.dataset.albumName;
    if (!nombreAlbum) return;

    contenedorDinamico.innerHTML=" ";

    const URLAlbum = `https://api.jamendo.com/v3.0/artists/tracks/?client_id=74cee064&format=jsonpretty&name=${nombreAlbum}`

    fetch(URLAlbum)
        .then(response => response.json())
        .then(data => {
            mostrarAlbumYPlaylist(data.results[0].name,data.results[0].image, data.results[0].tracks)
        })
        .catch(err => errorHtml(err))
    
}


// Mostrar el album seleccionado y su playlist en el DOM
// Creamos un contenedor con la informacion del album y una lista con su playlist
// Agregamos un evento click a cada cancion de la playlist para reproducirla

function mostrarAlbumYPlaylist(name,imageAlbum, playlist){
    
    // Limpiar el contenedor dinamico y crear el contenedor del album y su playlist.
    contenedorDinamico.innerHTML = ""

    // Contenedor del album con sus elementos img y titulo.
    const contenedorDinamicoAlbumMusica = document.createElement('div')
    contenedorDinamicoAlbumMusica.classList.add('contenedor-dinamico-album-musica')

    const contenedorDinamicoAlbumMusicaHeader = document.createElement('div')
    contenedorDinamicoAlbumMusicaHeader.classList.add('contenedor-dinamico-album-musica__header')
    contenedorDinamicoAlbumMusica.appendChild(contenedorDinamicoAlbumMusicaHeader)

    const img = document.createElement('img');
    const tituloAlbum = document.createElement('h2');

    img.src = imageAlbum;
    img.alt = name;
    tituloAlbum.textContent = name;

    contenedorDinamicoAlbumMusicaHeader.appendChild(img);
    contenedorDinamicoAlbumMusicaHeader.appendChild(tituloAlbum);

    // Contenedor de la playlist con su lista de canciones.
    // Cada cancion tiene un boton de play y un boton de agregar (sin funcionalidad aun).
    const contenedorDinamicoAlbumMusica__list = document.createElement('div')
    contenedorDinamicoAlbumMusica__list.classList.add('contenedor-dinamico-album-musica__lista')
    contenedorDinamicoAlbumMusica.appendChild(contenedorDinamicoAlbumMusica__list)

    const contenedorPlaylist = document.createElement('ul')
    contenedorDinamicoAlbumMusica__list.appendChild(contenedorPlaylist)


    playlist.forEach(music => {
        const elementoMusica = document.createElement('li')
        elementoMusica.dataset.audioUrl = music.audio;
        elementoMusica.dataset.name = music.name;
        elementoMusica.dataset.image = imageAlbum;
        elementoMusica.innerHTML=`
            <p>${music.name}</p>
            <div>
                <button class="btn-musica-play">▶️</button>
                <button class="btn-musica-agregar">➕</button>
            </div>
        `
        contenedorPlaylist.appendChild(elementoMusica)

    });

    contenedorDinamico.appendChild(contenedorDinamicoAlbumMusica)

    // Agregar evento click a cada cancion de la playlist
    contenedorPlaylist.addEventListener("click", musicaSeleccionadaEnLista)
    contenedorPlaylist.addEventListener("click", agregarFavoritoSeleccionado)
}

// Reproducir la musica seleccionada en la playlist
// Obtenemos la URL del audio y el nombre de la cancion del elemento clickeado
// Llamamos a la funcion reproducirMusica para reproducir la cancion

function musicaSeleccionadaEnLista(e) {
    const elementoClickeado = e.target;

    if (elementoClickeado.classList.contains("btn-musica-play")) {

        const listItem = elementoClickeado.closest('li'); 
        const audioUrl = listItem.dataset.audioUrl;
        const nombreCancionSelec = listItem.dataset.name;
        reproducirMusica(audioUrl,nombreCancionSelec);
        btnPlayPause.textContent = '⏸';
    }
}

// Toma la informacion de la cancion seleccionada 
function agregarFavoritoSeleccionado(e) {

    const elementoClickeado = e.target;

    if (elementoClickeado.classList.contains("btn-musica-agregar")) {
        const cancion = elementoClickeado.closest('li'); 
        agregarFavoritoALaLista({
            name: cancion.dataset.name,
            audio: cancion.dataset.audioUrl,
            image: cancion.dataset.image
        });
    }
}

// Agrega la cancion seleccionada a la lista de favoritos en localStorage
function agregarFavoritoALaLista(cancionData) {
    cargarFavoritos().then(favoritos => {

        const yaExiste = favoritos.filter(fav => fav.name === cancionData.name).length > 0;

        if (yaExiste){
            alertaCancionAgregada();
             return;
        }
        
        favoritos.push(cancionData);

        guardarFavoritos(favoritos);

        alertaCancionAgregar();
        
    });
}

// Evento para el boton de play/pause en la barra de navegacion
btnPlayPause.addEventListener("click",togglePlayPause)

// Reproducir la musica
// Cambiamos el src del audio al URL de la cancion seleccionada y la reproducimos
// Actualizamos el nombre de la cancion en la barra de navegacion
function reproducirMusica(url,nombreCancion) {
    nombreCancionNavBar.textContent = nombreCancion
    audioMusica.src = url;
    audioMusica.play();
    cancionActualReproduccion = url;
}

// Toggle Play/Pause
// Si el audio esta pausado, lo reproducimos y cambiamos el icono del boton a pause
// Si el audio esta reproduciendo, lo pausamos y cambiamos el icono del boton a play
function togglePlayPause() { 
    const pause = '⏸';
    const play = '▶';

    if (!cancionActualReproduccion) return;

    if (audioMusica.paused) {
        audioMusica.play();
        btnPlayPause.textContent = pause;
    }else{
        audioMusica.pause();
        btnPlayPause.textContent = play;
    }

}


//volver al inicio al hacer click en el menu inicio
menuInicio.addEventListener("click",dataAlbums)

//mostrar favoritos al hacer click en el menu favorito
menuFavorito.addEventListener("click", () => {
    cargarFavoritos().then( listaFavoritos => {
        mostrarFavoritos(listaFavoritos)
    });
});

// Mostrar la lista de favoritos en el DOM
// Creamos una lista con los favoritos y les agregamos un evento click a cada uno para reproducir la cancion o eliminarla de favoritos
function mostrarFavoritos(listaFavoritos){
    
    contenedorDinamico.innerHTML = ""
    const contenedorListaFavoritos = document.createElement('div')
    contenedorListaFavoritos.classList.add('contenedor-dinamico-favoritos')

    const tituloAlbum = document.createElement('h2');
    tituloAlbum.textContent = "Mis Favoritos";
    contenedorListaFavoritos.appendChild(tituloAlbum)

    const contenedorUlListaFavoritos = document.createElement('ul')
    contenedorListaFavoritos.appendChild(contenedorUlListaFavoritos)

    listaFavoritos.forEach(favorito => {
        
        const elementoLiCancion = document.createElement('li')
        elementoLiCancion.dataset.audioUrl = favorito.audio;
        elementoLiCancion.dataset.name = favorito.name;
        elementoLiCancion.innerHTML=`
              <div class="contenedor-dinamico-favoritos-musica">
                <img src="${favorito.image}" alt="">
                <p>${favorito.name}</p>
              </div>
              <div>
                <button class="btn-musica-play">▶️</button>
                <button class="btn-eliminar">❌</button>
              </div>
        `
        contenedorUlListaFavoritos.appendChild(elementoLiCancion)
        
    });

    contenedorDinamico.appendChild(contenedorListaFavoritos)

    contenedorUlListaFavoritos.addEventListener("click", musicaSeleccionadaEnLista)
    contenedorUlListaFavoritos.addEventListener("click", eliminarFavorito)
    
}


// Cargar favoritos desde localStorage o desde el archivo favoritos.json
// Si hay favoritos en localStorage, los devolvemos como una promesa resuelta
// Si no, hacemos una peticion fetch al archivo favoritos.json y devolvemos los datos
function cargarFavoritos() {
    const favoritos = localStorage.getItem("favoritos");

    if (favoritos) {
        return Promise.resolve(JSON.parse(favoritos))
    }

    // cargar archivo json inicial si no hay favoritos en localStorage
    return fetch("./js/favoritos.json")
        .then(res => res.json())
        .then(data => {
            localStorage.setItem("favoritos", JSON.stringify(data));
            return data;
        })
        .catch(err => errorHtml(err))
}

// Guardar la lista de favoritos en localStorage
function guardarFavoritos(listaFavoritosNueva) {
    localStorage.setItem("favoritos", JSON.stringify(listaFavoritosNueva));
}

// Eliminar una cancion de la lista de favoritos
// Obtenemos el nombre de la cancion del elemento clickeado
// Cargamos la lista de favoritos, filtramos la cancion a eliminar y guardamos la nueva lista en localStorage
function eliminarFavorito(e) {
    const elementoClickeado = e.target;

    if (elementoClickeado.classList.contains("btn-eliminar")) {

        const listItem = elementoClickeado.closest('li');
        const nombreCancionAEliminar = listItem.dataset.name;
        console.log(nombreCancionAEliminar);
        cargarFavoritos().then(favoritos => {
            const nuevaPlaylistFavoritos = favoritos.filter(f => f.name !== nombreCancionAEliminar);
            guardarFavoritos(nuevaPlaylistFavoritos);
            mostrarFavoritos(nuevaPlaylistFavoritos)
        });
        alertaCancionEliminada();
    }

}

// Mostrar mensaje de error en el DOM
function errorHtml(errorMessage) {
    contenedorDinamico.innerHTML = `
        <div class="contenedor-dinamico-error">
            <h2>Problemas con la aplicación</h2>
            <p>Error: ${errorMessage}</p>
        </div>
    `;
}


//Mensajes de Alertas Toastify

function alertaCancionAgregar() {
    Toastify({
            text: "Agregado a Favoritos",
            className: "info",
            gravity: "bottom", 
            position: "right", 
            stopOnFocus: true, 
            style: {
                background: "rgba(38, 216, 2, 0.33)",
            }
        }).showToast();
}

function alertaCancionAgregada() {
    Toastify({
            text: "Ya esta agregado en Favoritos",
            className: "info",
            gravity: "bottom", 
            position: "right", 
            stopOnFocus: true, 
            style: {
                background: "rgba(216, 191, 2, 0.33)",
            }
        }).showToast();
}

function alertaCancionEliminada() {
    Toastify({
            text: "Eliminado de Favoritos",
            className: "info",
            gravity: "bottom", 
            position: "right", 
            stopOnFocus: true, 
            style: {
                background: "rgba(176, 7, 5, 0.33)",
            }
        }).showToast();
}


dataAlbums()

