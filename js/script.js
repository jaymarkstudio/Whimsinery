const track = document.querySelector('.featured-products');
const step = () => track.querySelector('.product-card').offsetWidth + 26;
document.querySelector('.slider-arrow.next').onclick = () => track.scrollBy({left: step()});
document.querySelector('.slider-arrow.prev').onclick = () => track.scrollBy({left: -step()});