initializeNavigation();

const galleryGrid = document.querySelector('.gallery-grid');
const galleryStatus = document.querySelector('.gallery-status');
let shownPhotos = '';

async function refreshGallery() {
  try {
    let photos = window.galleryPhotoSnapshot;
    if (location.protocol !== 'file:') {
      const options = { cache: 'no-store' };
      let response = await fetch('./photos.php', options);
      if (response.status === 404) response = await fetch('./photos.json', options);
      if (!response.ok) throw new Error('Gallery feed unavailable');
      photos = await response.json();
    }
    if (!Array.isArray(photos)) throw new Error('Gallery photo list unavailable');
    const nextPhotos = JSON.stringify(photos);

    if (nextPhotos !== shownPhotos) {
      const cards = photos.map(({ name, version }) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        const photo = document.createElement('img');
        const path = './photos/' + encodeURIComponent(name);
        const url = location.protocol === 'file:' ? path : path + '?v=' + version;

        link.className = 'gallery-photo';
        link.href = url;
        photo.src = url;
        photo.alt = name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        photo.loading = 'lazy';
        photo.decoding = 'async';
        link.append(photo);
        item.append(link);
        return item;
      });
      galleryGrid.replaceChildren(...cards);
      shownPhotos = nextPhotos;
    }

    const status = photos.length ? '' : 'No photos have been added yet.';
    if (galleryStatus.textContent !== status) galleryStatus.textContent = status;
  } catch {
    if (!shownPhotos) {
      galleryStatus.textContent = location.protocol === 'file:'
        ? 'Open the gallery through the website preview to load photos.'
        : 'Photos could not load. Please try again shortly.';
    }
  } finally {
    if (location.protocol !== 'file:') setTimeout(refreshGallery, 30000);
  }
}

refreshGallery();
