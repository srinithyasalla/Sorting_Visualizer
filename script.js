let array = [];
let steps = [];
let currentStep = 0;
let sortedIndices = new Set();

function showTheory() {
    let algo = document.getElementById("algo").value;
    let t = document.getElementById("theory");

    if (algo === "bubble") {
        t.innerHTML =
            "<b>Bubble Sort</b><br>" +
            "Compare two side-by-side elements.<br>" +
            "If they are in wrong order, swap them.<br>" +
            "After each full pass, the biggest unsorted element goes to its correct place.";
    }

    if (algo === "selection") {
        t.innerHTML =
            "<b>Selection Sort</b><br>" +
            "Find the smallest element in the unsorted part.<br>" +
            "Place it at the beginning of the unsorted part.<br>" +
            "One element gets fixed in every pass.";
    }

    if (algo === "insertion") {
        t.innerHTML =
            "<b>Insertion Sort</b><br>" +
            "Pick one element from the unsorted part.<br>" +
            "Shift bigger elements to the right to make space.<br>" +
            "Drop the picked element in its correct position.<br>" +
            "Just like sorting cards in your hand.";
    }

    if (algo === "") {
        t.innerHTML = "";
    }
}

function render(arr, step) {
    let c = document.getElementById("array");
    c.innerHTML = "";

    let compareSet = new Set();
    let swapSet = new Set();
    let currentSet = new Set();

    if (step) {
        if (step.type === "compare") {
            compareSet.add(step.i);
            if (step.j !== undefined) compareSet.add(step.j);
        }
        if (step.type === "swap") {
            swapSet.add(step.i);
            if (step.j !== undefined) swapSet.add(step.j);
        }
        if (step.type === "key") {
            currentSet.add(step.i);
        }
        if (step.sortedMark !== undefined) {
            sortedIndices.add(step.sortedMark);
        }
    }

    arr.forEach((v, idx) => {
        let d = document.createElement("div");
        d.className = "box";
        d.innerText = v;

        if (sortedIndices.has(idx)) d.classList.add("sorted");
        if (compareSet.has(idx)) { d.className = "box compare"; }
        if (swapSet.has(idx)) { d.className = "box swap"; }
        if (currentSet.has(idx)) { d.className = "box current"; }

        c.appendChild(d);
    });
}

function generateArray() {
    array = [];
    sortedIndices = new Set();
    steps = [];
    currentStep = 0;

    let n = parseInt(document.getElementById("size").value) || 6;
    n = Math.min(12, Math.max(3, n));

    for (let i = 0; i < n; i++) {
        array.push(Math.floor(Math.random() * 90) + 5);
    }

    render(array, null);
    document.getElementById("explanation").innerText = "Array is ready. Now click Start.";
    document.getElementById("complexity").innerHTML = "";
    document.getElementById("stepcount").innerText = "";
}

function prepareSteps() {
    let algo = document.getElementById("algo").value;

    if (!algo) {
        document.getElementById("explanation").innerText = "Please select an algorithm first.";
        return;
    }
    if (!array.length) {
        document.getElementById("explanation").innerText = "Please generate an array first.";
        return;
    }

    steps = [];
    sortedIndices = new Set();
    currentStep = 0;

    let arr = [...array];
    let order = document.getElementById("order").value;
    let asc = (order === "asc");

    // ---- BUBBLE SORT ----
    if (algo === "bubble") {
        for (let i = 0; i < arr.length; i++) {
            for (let j = 0; j < arr.length - i - 1; j++) {
                let cond = asc ? arr[j] > arr[j + 1] : arr[j] < arr[j + 1];

                steps.push({
                    arr: [...arr],
                    i: j,
                    j: j + 1,
                    type: "compare",
                    text: cond
                        ? "Comparing " + arr[j] + " and " + arr[j+1] + ". Since " + arr[j] + " > " + arr[j+1] + ", wrong order. Will swap."
                        : "Comparing " + arr[j] + " and " + arr[j+1] + ". Since " + arr[j] + " < " + arr[j+1] + ", already in correct order. No swap."
                });

                if (cond) {
                    let a = arr[j], b = arr[j + 1];
                    [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];

                    steps.push({
                        arr: [...arr],
                        i: j,
                        j: j + 1,
                        type: "swap",
                        text: "Swapped " + a + " and " + b + ". Now " + arr[j] + " is before " + arr[j+1] + "."
                    });
                }
            }

            steps.push({
                arr: [...arr],
                i: arr.length - i - 1,
                type: "sorted",
                sortedMark: arr.length - i - 1,
                text: arr[arr.length - i - 1] + " has reached its correct position. It is now sorted."
            });
        }
    }

    // ---- SELECTION SORT ----
    if (algo === "selection") {
        for (let i = 0; i < arr.length; i++) {
            let idx = i;

            for (let j = i + 1; j < arr.length; j++) {
                let cond = asc ? arr[j] < arr[idx] : arr[j] > arr[idx];

                steps.push({
                    arr: [...arr],
                    i: idx,
                    j: j,
                    type: "compare",
                    text: cond
                        ? "Comparing " + arr[idx] + " and " + arr[j] + ". Since " + arr[j] + " < " + arr[idx] + ", new minimum is " + arr[j] + "."
                        : "Comparing " + arr[idx] + " and " + arr[j] + ". Since " + arr[idx] + " < " + arr[j] + ", current minimum " + arr[idx] + " stays."
                });

                if (cond) idx = j;
            }

            if (idx !== i) {
                let a = arr[i], b = arr[idx];
                [arr[i], arr[idx]] = [arr[idx], arr[i]];

                steps.push({
                    arr: [...arr],
                    i: i,
                    j: idx,
                    type: "swap",
                    text: "Smallest element found is " + arr[i] + ". Placing it at position " + i + " by swapping with " + b + "."
                });
            }

            steps.push({
                arr: [...arr],
                i: i,
                type: "sorted",
                sortedMark: i,
                text: arr[i] + " is now placed at its correct position " + i + ". It is sorted."
            });
        }
    }

    // ---- INSERTION SORT ----
    if (algo === "insertion") {
        for (let i = 1; i < arr.length; i++) {
            let key = arr[i];
            let j = i - 1;

            steps.push({
                arr: [...arr],
                i: i,
                type: "key",
                text: "Picked up " + key + " from position " + i + ". Finding its correct spot in the sorted part."
            });

            while (j >= 0 && (asc ? arr[j] > key : arr[j] < key)) {
                steps.push({
                    arr: [...arr],
                    i: j,
                    j: j + 1,
                    type: "compare",
                    text: arr[j] + " > " + key + ". So shift " + arr[j] + " one step right to make space."
                });

                arr[j + 1] = arr[j];

                steps.push({
                    arr: [...arr],
                    i: j + 1,
                    type: "swap",
                    text: "Shifted " + arr[j + 1] + " to position " + (j + 1) + ". Making space for " + key + "."
                });

                j--;
            }

            arr[j + 1] = key;

            steps.push({
                arr: [...arr],
                i: j + 1,
                type: "sorted",
                sortedMark: j + 1,
                text: "Dropped " + key + " at position " + (j + 1) + ". It is now in its correct spot."
            });
        }
    }

    render(array, null);
    document.getElementById("explanation").innerText = "Steps are ready. Click Next to go step by step.";
    document.getElementById("stepcount").innerText = "0 of " + steps.length + " steps";
}

function showStep(s) {
    render(s.arr, s);
    document.getElementById("explanation").innerText = s.text;
    document.getElementById("stepcount").innerText = currentStep + " of " + steps.length + " steps";
}

function nextStep() {
    if (steps.length === 0) {
        document.getElementById("explanation").innerText = "Please generate an array and click Start first.";
        return;
    }

    if (currentStep >= steps.length) {
        for (let i = 0; i < array.length; i++) sortedIndices.add(i);
        render(steps[steps.length - 1].arr, null);
        document.getElementById("explanation").innerText = "All elements are sorted successfully!";
        document.getElementById("stepcount").innerText = steps.length + " of " + steps.length + " steps";
        showComplexity();
        return;
    }

    showStep(steps[currentStep]);
    currentStep++;
}

function prevStep() {
    if (currentStep <= 0) return;

    currentStep--;

    sortedIndices = new Set();
    for (let k = 0; k < currentStep; k++) {
        if (steps[k].sortedMark !== undefined) {
            sortedIndices.add(steps[k].sortedMark);
        }
    }

    let s = steps[currentStep];
    render(s.arr, s);
    document.getElementById("explanation").innerText = s.text;
    document.getElementById("stepcount").innerText = currentStep + " of " + steps.length + " steps";
}

function showComplexity() {
    let algo = document.getElementById("algo").value;

    let data = {
        bubble: {
            best:      "O(n)",
            bestNote:  "Array is already sorted. Only 1 pass needed, no swaps.",
            avg:       "O(n^2)",
            avgNote:   "Elements are in random order. On average n x n comparisons happen.",
            worst:     "O(n^2)",
            worstNote: "Array is in reverse order. Every pair needs a swap.",
            space:     "O(1)",
            spaceNote: "No extra array is created. Sorting is done in the same array.",
            stable:    "Yes",
            stableNote:"Equal elements keep their original order. Example: if array has two 5s, their left-right position stays the same after sorting."
        },
        selection: {
            best:      "O(n^2)",
            bestNote:  "Even if array is sorted, it still scans the full unsorted part every pass.",
            avg:       "O(n^2)",
            avgNote:   "Always does n x n comparisons regardless of input.",
            worst:     "O(n^2)",
            worstNote: "Same as best case. Always scans everything.",
            space:     "O(1)",
            spaceNote: "No extra array is created. Sorting is done in the same array.",
            stable:    "No",
            stableNote:"Equal elements may change their original order. Example: if array has two 5s, their left-right position can swap during sorting."
        },
        insertion: {
            best:      "O(n)",
            bestNote:  "Array is already sorted. Each element just gets compared once and placed.",
            avg:       "O(n^2)",
            avgNote:   "Elements are in random order. Each element may shift through many positions.",
            worst:     "O(n^2)",
            worstNote: "Array is in reverse order. Each new element shifts all the way to position 0.",
            space:     "O(1)",
            spaceNote: "No extra array is created. Sorting is done in the same array.",
            stable:    "Yes",
            stableNote:"Equal elements keep their original order. Example: if array has two 5s, their left-right position stays the same after sorting."
        }
    };

    let d = data[algo];
    if (!d) return;

    document.getElementById("complexity").innerHTML =
        '<div class="cbox"><div class="clabel">Best case time</div><div class="cval">' + d.best + '</div><div class="cnote">' + d.bestNote + '</div></div>' +
        '<div class="cbox"><div class="clabel">Average case time</div><div class="cval">' + d.avg + '</div><div class="cnote">' + d.avgNote + '</div></div>' +
        '<div class="cbox"><div class="clabel">Worst case time</div><div class="cval">' + d.worst + '</div><div class="cnote">' + d.worstNote + '</div></div>' +
        '<div class="cbox"><div class="clabel">Space complexity</div><div class="cval">' + d.space + '</div><div class="cnote">' + d.spaceNote + '</div></div>' +
        '<div class="cbox"><div class="clabel">Stable sort?</div><div class="cval">' + d.stable + '</div><div class="cnote">' + d.stableNote + '</div></div>';
}