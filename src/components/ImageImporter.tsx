import type { LoadedImage } from '../image/imageData';

type ImageImporterProps = {
  image: LoadedImage | null;
  error: string | null;
  onFile: (file: File) => void;
};

export function ImageImporter({ image, error, onFile }: ImageImporterProps) {
  return (
    <section className="panel">
      <h2>1. 导入图片</h2>
      <label className="drop-zone">
        <input type="file" accept="image/*" onChange={(event) => event.target.files?.[0] && onFile(event.target.files[0])} />
        <span>选择头像、宠物照、动漫图或 Logo</span>
      </label>
      {image ? <p>已载入 {image.name}，原图 {image.width} × {image.height}</p> : null}
      {error ? <p className="error">{error}</p> : null}
    </section>
  );
}
