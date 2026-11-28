const board = document.getElementById("chessboard");

const whiteCaptured = [];
const blackCaptured = [];

let selectedSquare = null;
let currentTurn = "white";

const pieces = [

["bR","bN","bB","bQ","bK","bB","bN","bR"],

["bP","bP","bP","bP","bP","bP","bP","bP"],

["","","","","","","",""],

["","","","","","","",""],

["","","","","","","",""],

["","","","","","","",""],

["wP","wP","wP","wP","wP","wP","wP","wP"],

["wR","wN","wB","wQ","wK","wB","wN","wR"]

];

function isWhitePiece(piece){
    return piece && piece.startsWith("w");
}

function isBlackPiece(piece){
    return piece && piece.startsWith("b");
}

function updateCapturedPieces(){

    document.getElementById("whiteCount").textContent =
    whiteCaptured.length;

    document.getElementById("blackCount").textContent =
    blackCaptured.length;

    document.getElementById("whiteCaptured").innerHTML =
    whiteCaptured.map(piece =>
        `<div class="captured-piece">
            <img src="pieces/${piece}.png">
        </div>`
    ).join("");

    document.getElementById("blackCaptured").innerHTML =
    blackCaptured.map(piece =>
        `<div class="captured-piece">
            <img src="pieces/${piece}.png">
        </div>`
    ).join("");
}

function createBoard(){

    board.innerHTML = "";

    for(let row = 0; row < 8; row++){

        for(let col = 0; col < 8; col++){

            const square =
            document.createElement("div");

            square.classList.add("square");

            if((row + col) % 2 === 0){
                square.classList.add("white");
            }else{
                square.classList.add("black");
            }

            square.dataset.row = row;
            square.dataset.col = col;

            if(pieces[row][col] !== ""){

                const img =
                document.createElement("img");

                img.src =
                `pieces/${pieces[row][col]}.png`;

                img.classList.add("piece");

                square.appendChild(img);
            }

            square.addEventListener(
                "click",
                squareClick
            );

            board.appendChild(square);
        }
    }
}

function isValidPawnMove(
    fromRow,
    fromCol,
    toRow,
    toCol
){

    const piece =
    pieces[fromRow][fromCol];

    const target =
    pieces[toRow][toCol];

    // WHITE PAWN

    if(piece === "wP"){

        if(
            fromCol === toCol &&
            toRow === fromRow - 1 &&
            target === ""
        ){
            return true;
        }

        if(
            fromRow === 6 &&
            fromCol === toCol &&
            toRow === 4 &&
            target === "" &&
            pieces[5][fromCol] === ""
        ){
            return true;
        }

        if(
            Math.abs(toCol-fromCol)===1 &&
            toRow===fromRow-1 &&
            isBlackPiece(target)
        ){
            return true;
        }
    }

    // BLACK PAWN

    if(piece === "bP"){

        if(
            fromCol === toCol &&
            toRow === fromRow + 1 &&
            target === ""
        ){
            return true;
        }

        if(
            fromRow === 1 &&
            fromCol === toCol &&
            toRow === 3 &&
            target === "" &&
            pieces[2][fromCol] === ""
        ){
            return true;
        }

        if(
            Math.abs(toCol-fromCol)===1 &&
            toRow===fromRow+1 &&
            isWhitePiece(target)
        ){
            return true;
        }
    }

    return false;
}
// ROOK MOVE
function isValidRookMove(
    fromRow,
    fromCol,
    toRow,
    toCol
){

    if(
        fromRow !== toRow &&
        fromCol !== toCol
    ){
        return false;
    }

    if(fromRow === toRow){

        let step =
        toCol > fromCol ? 1 : -1;

        for(
            let col = fromCol + step;
            col !== toCol;
            col += step
        ){

            if(
                pieces[fromRow][col] !== ""
            ){
                return false;
            }
        }
    }else{

        let step =
        toRow > fromRow ? 1 : -1;

        for(
            let row = fromRow + step;
            row !== toRow;
            row += step
        ){

            if(
                pieces[row][fromCol] !== ""
            ){
                return false;
            }
        }
    }

    return true;
}


// BISHOP MOVE
function isValidBishopMove(
    fromRow,
    fromCol,
    toRow,
    toCol
){

    const rowDiff =
    Math.abs(toRow-fromRow);

    const colDiff =
    Math.abs(toCol-fromCol);

    if(rowDiff !== colDiff){
        return false;
    }

    let rowStep =
    toRow > fromRow ? 1 : -1;

    let colStep =
    toCol > fromCol ? 1 : -1;

    let row = fromRow + rowStep;
    let col = fromCol + colStep;

    while(
        row !== toRow &&
        col !== toCol
    ){

        if(
            pieces[row][col] !== ""
        ){
            return false;
        }

        row += rowStep;
        col += colStep;
    }

    return true;
}
// KING MOVE
function isValidKingMove(
    fromRow,
    fromCol,
    toRow,
    toCol
){

    const rowDiff =
    Math.abs(toRow-fromRow);

    const colDiff =
    Math.abs(toCol-fromCol);

    return (
        rowDiff <= 1 &&
        colDiff <= 1
    );
}
// KNIGHT MOVE
function isValidKnightMove(
    fromRow,
    fromCol,
    toRow,
    toCol
){
    const rowDiff =
    Math.abs(toRow - fromRow);

    const colDiff =
    Math.abs(toCol - fromCol);

    return (
        (rowDiff === 2 && colDiff === 1) ||
        (rowDiff === 1 && colDiff === 2)
    );
}
// QUEEN MOVE

function isValidQueenMove(
    fromRow,
    fromCol,
    toRow,
    toCol
){
    return (
        isValidRookMove(
            fromRow,
            fromCol,
            toRow,
            toCol
        ) ||
        isValidBishopMove(
            fromRow,
            fromCol,
            toRow,
            toCol
        )
    );
}

//  SQUARE UNDER ATTACK 

function isSquareUnderAttack(row, col, attackerColor) {

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {

            const piece = pieces[r][c];

            if (piece === "") continue;

            if (
                attackerColor === "white" &&
                !isWhitePiece(piece)
            ) continue;

            if (
                attackerColor === "black" &&
                !isBlackPiece(piece)
            ) continue;

            let canAttack = false;

            if (piece.endsWith("P")) {
                if (piece === "wP") {
                    canAttack =
                        row === r - 1 &&
                        (col === c - 1 || col === c + 1);
                } else {
                    canAttack =
                        row === r + 1 &&
                        (col === c - 1 || col === c + 1);
                }
            }

            if (piece.endsWith("R")) {
                canAttack =
                    isValidRookMove(r, c, row, col);
            }

            if (piece.endsWith("B")) {
                canAttack =
                    isValidBishopMove(r, c, row, col);
            }

            if (piece.endsWith("Q")) {
                canAttack =
                    isValidQueenMove(r, c, row, col);
            }

            if (piece.endsWith("N")) {
                canAttack =
                    isValidKnightMove(r, c, row, col);
            }

            if (piece.endsWith("K")) {
                canAttack =
                    isValidKingMove(r, c, row, col);
            }

            if (canAttack) return true;
        }
    }

    return false;
}

// CHECK KING IS CHECKED 

function isKingInCheck(color) {

    let kingRow = -1;
    let kingCol = -1;

    const kingPiece =
        color === "white" ? "wK" : "bK";

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {

            if (pieces[r][c] === kingPiece) {
                kingRow = r;
                kingCol = c;
            }
        }
    }

    const enemyColor =
        color === "white"
            ? "black"
            : "white";

    return isSquareUnderAttack(
        kingRow,
        kingCol,
        enemyColor
    );
}

// MOVE CAUSE CHECK-- CHECK HOGA USS MOVE SE KI NHI

function wouldMoveCauseCheck(
    fromRow,
    fromCol,
    toRow,
    toCol
) {

    const movingPiece =
        pieces[fromRow][fromCol];

    const capturedPiece =
        pieces[toRow][toCol];

    pieces[toRow][toCol] =
        movingPiece;

    pieces[fromRow][fromCol] =
        "";

    const color =
        isWhitePiece(movingPiece)
            ? "white"
            : "black";

    const check =
        isKingInCheck(color);

    pieces[fromRow][fromCol] =
        movingPiece;

    pieces[toRow][toCol] =
        capturedPiece;

    return check;
}

function squareClick(){

    const row =
    Number(this.dataset.row);

    const col =
    Number(this.dataset.col);

    if(!selectedSquare){

        const selectedPiece =
        pieces[row][col];

        if(selectedPiece === ""){
            return;
        }

        if(
            currentTurn === "white" &&
            isBlackPiece(selectedPiece)
        ){
            alert("White Turn");
            return;
        }

        if(
            currentTurn === "black" &&
            isWhitePiece(selectedPiece)
        ){
            alert("Black Turn");
            return;
        }

        selectedSquare = {
            row,
            col
        };

        this.classList.add("selected");

        return;
    }

    const fromRow =
    selectedSquare.row;

    const fromCol =
    selectedSquare.col;

    const movingPiece =
    pieces[fromRow][fromCol];

    const targetPiece =
    pieces[row][col];

    if(
        isWhitePiece(movingPiece) &&
        isWhitePiece(targetPiece)
    ){
        alert("Cannot capture own piece");
        selectedSquare = null;
        createBoard();
        return;
    }

    if(
        isBlackPiece(movingPiece) &&
        isBlackPiece(targetPiece)
    ){
        alert("Cannot capture own piece");
        selectedSquare = null;
        createBoard();
        return;
    }

    let validMove = true;

    if(
        movingPiece === "wP" ||
        movingPiece === "bP"
    ){
        validMove =
        isValidPawnMove(
            fromRow,
            fromCol,
            row,
            col
        );
    }

    if(
        movingPiece === "wR" ||
        movingPiece === "bR"
    ){
        validMove =
        isValidRookMove(
            fromRow,
            fromCol,
            row,
            col
        );
    }

    if(
        movingPiece === "wB" ||
        movingPiece === "bB"
    ){
        validMove =
        isValidBishopMove(
            fromRow,
            fromCol,
            row,
            col
        );
    }

    if(
        movingPiece === "wK" ||
        movingPiece === "bK"
    ){
        validMove =
        isValidKingMove(
            fromRow,
            fromCol,
            row,
            col
        );
    }

    // KNIGHT
if (
    movingPiece === "wN" ||
    movingPiece === "bN"
) {
    validMove =
    isValidKnightMove(
        fromRow,
        fromCol,
        row,
        col
    );
}

// QUEEN
if (
    movingPiece === "wQ" ||
    movingPiece === "bQ"
) {
    validMove =
    isValidQueenMove(
        fromRow,
        fromCol,
        row,
        col
    );
}

    if(!validMove){

        alert("Invalid Move");

        selectedSquare = null;

        createBoard();

        return;
    }

    if (
    wouldMoveCauseCheck(
        fromRow,
        fromCol,
        row,
        col
    )
) {
    alert(
        "Invalid Move! King would remain in check."
    );

    selectedSquare = null;

    createBoard();

    return;
}

    if(targetPiece !== ""){

        if(
            isWhitePiece(targetPiece)
        ){
            whiteCaptured.push(
                targetPiece
            );
        }else{

            blackCaptured.push(
                targetPiece
            );
        }

        updateCapturedPieces();
    }


    pieces[row][col] =
    movingPiece;

    pieces[fromRow][fromCol] =
    "";

    
    const opponentColor =
    currentTurn === "white"
        ? "black"
        : "white";

        

if (isKingInCheck(opponentColor)) {

    setTimeout(() => {
        alert(
            opponentColor.toUpperCase()
            + " KING IS IN CHECK!"
        );
    }, 100);
}


    currentTurn =
    currentTurn === "white"
    ? "black"
    : "white";

    selectedSquare = null;

    createBoard();
}

createBoard();
updateCapturedPieces();