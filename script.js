$(document).ready(function () {
   // Game state
   let gameState = {
      score: 0,
      categories: [],
      clues: {},
      currentClue: null,
   };

   // DOM elements
   const $gameBoard = $("#game-board");
   const $score = $("#score");
   const $restartGame = $("#restart-game");
   const $loading = $("#loading");

   // Initialize the game
   initGame();

   // Event handlers
   $restartGame.on("click", initGame);

   // Initialize the game
   function initGame() {
      gameState.score = 0;
      gameState.categories = [];
      gameState.clues = {};
      updateScore();

      $loading.show();
      $gameBoard.empty();

      // Fetch categories and clues from the API
      fetchCategories();
   }

   // Fetch categories from the API
   function fetchCategories() {
      // Get 100 categories from API
      $.ajax({
         url: "https://rithm-jeopardy.herokuapp.com/api/categories?count=100",
         success: function (categories) {
            // Randomly select 6 categories
            gameState.categories = getRandomCategories(categories, 6);
            fetchCluesForCategories();
         },
      });
   }

   // Get random categories from the list
   function getRandomCategories(categories, count) {
      // Shuffle the categories array
      const shuffled = [...categories].sort(() => 0.5 - Math.random());
      // Return the first 'count' categories
      return shuffled.slice(0, count);
   }

   // Fetch clues for each category
   function fetchCluesForCategories() {
      let categoriesProcessed = 0;

      gameState.categories.forEach((category) => {
         $.ajax({
            url: `https://rithm-jeopardy.herokuapp.com/api/category?id=${category.id}`,
            success: function (categoryData) {
               // Store clues by category ID
               gameState.clues[category.id] = categoryData.clues.slice(0, 5); // Take first 5 clues

               categoriesProcessed++;

               // When all categories have been processed, build the game board
               if (categoriesProcessed === gameState.categories.length) {
                  buildGameBoard();
               }
            },
         });
      });
   }

   // Build the game board UI
   function buildGameBoard() {
      $loading.hide();

      // Create category headers
      gameState.categories.forEach((category) => {
         const $categoryHeader = $("<div>")
            .addClass("category-header")
            .text(category.title.toUpperCase());
         $gameBoard.append($categoryHeader);
      });

      // Create clue cells
      for (let i = 0; i < 5; i++) {
         // 5 rows of clues
         gameState.categories.forEach((category) => {
            const $clueCell = $("<div>")
               .addClass("clue-cell")
               .attr("data-category-id", category.id)
               .attr("data-clue-index", i)
               .html("?")
               .on("click", handleClueClick);

            $gameBoard.append($clueCell);
         });
      }
   }

   // Handle clicking on a clue
   function handleClueClick() {
      const $cell = $(this);

      // Ignore if already used
      if ($cell.hasClass("used")) return;

      const categoryId = $cell.data("category-id");
      const clueIndex = $cell.data("clue-index");

      // Find the clue for this category and index
      const clues = gameState.clues[categoryId];
      if (!clues || clues.length <= clueIndex) return;

      const clue = clues[clueIndex];

      // If cell shows '?', show the question
      if ($cell.text() === "?") {
         $cell.removeClass("clue-cell").addClass("question").text(clue.question);
      }
      // If cell shows the question, show the answer
      else if ($cell.hasClass("question")) {
         $cell.removeClass("question").addClass("answer").text(clue.answer).addClass("used");
      }
      // If cell shows the answer, do nothing
   }

   // Update the score display
   function updateScore() {
      $score.text(gameState.score);
   }

   buildGameBoard();

   gameState.clues[category.id] = sampleClues[category.id] || sampleClues[1];
});
