function binarySearch(a, target) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (a[mid] === target) return mid;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

// demo
const arr = [1, 3, 5, 7, 9];
console.log(binarySearch(arr, 7)); // 3
console.log(binarySearch(arr, 2)); // -1
