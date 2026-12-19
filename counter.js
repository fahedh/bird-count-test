const total = document.querySelector('#total');
let totalCount = 0;

document.querySelectorAll('.bird-list li').forEach((row) => {
  let count = 0;
  const display = row.querySelector('.bird-count');
  row.querySelector('button').addEventListener('click', () => {
    count += 1;
    totalCount += 1;
    display.textContent = count;
    total.textContent = totalCount;
  });
});
