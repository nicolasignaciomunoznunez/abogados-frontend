import { fotoAncha } from '../../domain/imagenes';

// Foto de borde a borde (public/img/inicio): <nombre>-1600.avif y, para el celular en vertical,
// <nombre>-movil.avif, el cuadrado central, que es lo único que alcanza a verse. Lo demás son
// las props del <img>. Los navegadores sin AVIF usan el WebP.
export default function FotoAncha({ nombre, ...props }) {
  return (
    <picture>
      <source type="image/avif" media="(max-width: 500px) and (orientation: portrait)" srcSet={`/img/inicio/${nombre}-movil.avif`} />
      <source type="image/avif" srcSet={`/img/inicio/${nombre}-1600.avif`} />
      <img {...fotoAncha(nombre)} alt="" width="1600" height="900" {...props} />
    </picture>
  );
}
