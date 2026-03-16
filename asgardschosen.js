/**
 *------
 * BGA framework: Gregory Isabelli & Emmanuel Colin & BoardGameArena
 * AsgardsChosen implementation : © Kevin Espinoza kcesp1996@gmail.com
 *
 * This code has been produced on the BGA studio platform for use on http://boardgamearena.com.
 * See http://en.boardgamearena.com/#!doc/Studio for more information.
 * -----
 *
 * asgardschosen.js
 *
 * AsgardsChosen user interface script
 * 
 * In this file, you are describing the logic of your user interface, in Javascript language.
 *
 */

define([
    "dojo","dojo/_base/declare",
    "ebg/core/gamegui",
    "ebg/counter",
    "ebg/expandablesection",
    "./modules/js/scrollmapWithZoom"
],
function (dojo, declare) {
    return declare("bgagame.asgardschosen", ebg.core.gamegui, {
        constructor: function(){
            console.log('asgardschosen constructor');
              
            // Here, you can init the global variables of your user interface
            // Example:
            // this.myGlobalValue = 0;

            this.TERRAIN_WIDTH = 200;
            this.TERRAIN_HEIGHT = 200;

            this.CIRCLE_RADIUS_RATIO = 0.28;
            this.CIRCLE_RADIUS = this.TERRAIN_WIDTH * this.CIRCLE_RADIUS_RATIO;
            this.CIRCLE_WIDTH = 2 * this.CIRCLE_RADIUS;

            this.LAND_TILE_WIDTH = this.TERRAIN_WIDTH * 2;
            this.LAND_TILE_HEIGHT = this.TERRAIN_HEIGHT + this.CIRCLE_RADIUS;

            this.TERRAIN_TILE_CORNER_OFFSET = {
                0: "-1,1",
                90: "1,1",
                180: "1,-1",
                270: "-1,-1"
            };
            this.LAND_TILE_TERRITORY_OFFSETS = {
                0: {
                    "left": "0,0",
                    "right": "2,0",
                    "enchantedland": "1,1"
                },
                90: {
                    "left": "0,0",
                    "right": "0,-2",
                    "enchantedland": "1,-1"
                },
                180: {
                    "left": "0,0",
                    "right": "-2,0",
                    "enchantedland": "-1,-1"
                },
                270: {
                    "left": "0,0",
                    "right": "0,2",
                    "enchantedland": "-1,1"
                }
            };
        },
        
        /*
            setup:
            
            This method must set up the game user interface according to current game situation specified
            in parameters.
            
            The method is called each time the game interface is displayed to a player, ie:
            _ when the game starts
            _ when a player refreshes the game page (F5)
            
            "gamedatas" argument contains all datas retrieved by your "getAllDatas" PHP method.
        */
        
        setup: function( gamedatas )
        {
            console.log( "Starting game setup" );

            this.getGameAreaElement().insertAdjacentHTML('beforeend', `
                <div id="map_container" class="scrollmap_container">
                </div>
            `);

            this.scrollmap = new ebg.scrollmapWithZoom();
            this.scrollmap.zoom = 0.8;
            this.scrollmap.createCompletely( $('map_container') );

            const TILE_MAP = gamedatas.game_board;

            Object.entries(TILE_MAP).forEach(([coordinates, tile]) => {
                const [ X, Y ] = this.getCoordinatesFromString(coordinates);
                const TILE_TYPE = tile["type"];
                const TILE_ROTATION = tile["rotation"];
                const TILE_ID = tile["id"];

                // console.log(`terrain: ${X}, ${Y}`)
                // console.log(`tile_id: ${TILE_ID}`)

                if (TILE_TYPE === "land") {
                    this.placeLandTile(X, Y, TILE_ROTATION, TILE_ID);
                }
                if (TILE_TYPE === "city") {
                    this.placeCityTile(X, Y, TILE_ROTATION, TILE_ID);
                }
            });


            // delete in release
            // delete in release
            // delete in release
            const legalTilePlacementCoords = {
                "-3,3": { "type": "land", "rotation": 180, "id": "landtile_7" },
                "1,3": { "type": "land", "rotation": 180, "id": "landtile_7" },
                "7,3": { "type": "land", "rotation": 180, "id": "landtile_7" },
                "-5,1": { "type": "land", "rotation": 180, "id": "landtile_7" },
                "-5,-1": { "type": "land", "rotation": 180, "id": "landtile_7" },
                "-3,-3": { "type": "land", "rotation": 180, "id": "landtile_7" },
                "7,-3": { "type": "land", "rotation": 180, "id": "landtile_7" },
                "-1,-5": { "type": "land", "rotation": 180, "id": "landtile_7" },
                "1,-5": { "type": "land", "rotation": 180, "id": "landtile_7" },
                "3,-5": { "type": "land", "rotation": 180, "id": "landtile_7" },
            };

            const scrollmapContainer = document.getElementsByClassName('scrollmap_scrollable')[0];

            const legalTileContainer = document.createElement('div');
            legalTileContainer.id = "legal-tile-container";
            scrollmapContainer.appendChild(legalTileContainer);

            Object.entries(legalTilePlacementCoords).forEach(([coordinates, tile]) => {
                const [ x, y ] = this.getCoordinatesFromString(coordinates);
                const tileType = tile["type"];
                const tileRotation = tile["rotation"];
                const tileId = tile['id'];

                this.placeLandTileBlank4(tileId, x, y, tileRotation);

                // const blankTile = this.constructLandTileContainer(x, y, `${x}_${y}_${tileId}`, tileRotation);
                // this.placeBlankLandTile(tileId, x, y, tileRotation, blankTile, legalTileContainer);
            });

            // document.getElementsByClassName('scrollmap_scrollable')[0].insertAdjacentHTML('beforeend', `
            //     <div id="legal-tile-container"></div>
            // `);
            // const legalTileContainer = document.getElementById('legal-tile-container');

            // Object.entries(legalTilePlacementCoords).forEach(([coordinates, tile]) => {
            //     const [ x, y ] = this.getCoordinatesFromString(coordinates);
            //     const tile_type = tile["type"];
            //     const tile_rotation = tile["rotation"];

            //     // console.log(`terrain: ${X}, ${Y}`)
            //     // console.log(`tile_id: ${TILE_ID}`)

            //     if (tile_type === "land") {
            //         this.placeLandTileBlank(x, y, tile_rotation, legalTileContainer);
            //     }
            //     if (tile_type === "city") {
            //         this.placeCityTileBlank(x, y, tile_rotation, legalTileContainer);
            //     }
            // });

            // Object.entries(legalTilePlacementCoords).forEach(([coordinates, tile]) => {
            //     const [ X, Y ] = this.getCoordinatesFromString(coordinates);
            //     const TILE_TYPE = tile["type"];
            //     const TILE_ROTATION = tile["rotation"];
            //     const TILE_ID = tile["id"];

            //     if (TILE_TYPE === "land") {
            //         this.placeLandTileBlank2(X, Y, TILE_ROTATION, TILE_ID);
            //     }
            // });


            // delete in release
            // delete in release
            // delete in release


            // Example to add a div on the game area
            document.getElementById('game_play_area').insertAdjacentHTML('beforeend', `
                <div id="player-tables"></div>
            `);
            
            // Setting up player boards
            Object.values(gamedatas.players).forEach(player => {
                // example of setting up players boards
                this.getPlayerPanelElement(player.id).insertAdjacentHTML('beforeend', `
                    <div id="player-counter-${player.id}">A player counter</div>
                `);

                // example of adding a div for each player
                document.getElementById('player-tables').insertAdjacentHTML('beforeend', `
                    <div id="player-table-${player.id}">
                        <strong>${player.name}</strong>
                        <div>Player zone content goes here</div>
                    </div>
                `);
            });
            
            // TODO: Set up your game interface here, according to "gamedatas"
            
 
            // Setup game notifications to handle (see "setupNotifications" method below)
            this.setupNotifications();

            console.log( "Ending game setup" );
        },
       

        ///////////////////////////////////////////////////
        //// Game & client states
        
        // onEnteringState: this method is called each time we are entering into a new game state.
        //                  You can use this method to perform some user interface changes at this moment.
        //
        onEnteringState: function( stateName, args )
        {
            console.log( 'Entering state: '+stateName, args );
            
            switch( stateName )
            {
            
            /* Example:
            
            case 'myGameState':
            
                // Show some HTML block at this game state
                dojo.style( 'my_html_block_id', 'display', 'block' );
                
                break;
           */
           
           
            case 'dummy':
                break;
            }
        },

        // onLeavingState: this method is called each time we are leaving a game state.
        //                 You can use this method to perform some user interface changes at this moment.
        //
        onLeavingState: function( stateName )
        {
            console.log( 'Leaving state: '+stateName );
            
            switch( stateName )
            {
            
            /* Example:
            
            case 'myGameState':
            
                // Hide the HTML block we are displaying only during this game state
                dojo.style( 'my_html_block_id', 'display', 'none' );
                
                break;
           */
           
           
            case 'dummy':
                break;
            }               
        }, 

        // onUpdateActionButtons: in this method you can manage "action buttons" that are displayed in the
        //                        action status bar (ie: the HTML links in the status bar).
        //        
        onUpdateActionButtons: function( stateName, args )
        {
            console.log( 'onUpdateActionButtons: '+stateName, args );
                      
            if( this.isCurrentPlayerActive() )
            {            
                switch( stateName )
                {
                 case 'playerTurn':    
                    const playableCardsIds = args.playableCardsIds; // returned by the argPlayerTurn

                    // Add test action buttons in the action status bar, simulating a card click:
                    playableCardsIds.forEach(
                        cardId => this.statusBar.addActionButton(_('Play card with id ${card_id}').replace('${card_id}', cardId), () => this.onCardClick(cardId))
                    ); 

                    this.statusBar.addActionButton(_('Pass'), () => this.bgaPerformAction("actPass"), { color: 'secondary' }); 
                    break;
                }
            }
        },

        ///////////////////////////////////////////////////
        //// Utility methods
        
        /*
        
            Here, you can defines some utility methods that you can use everywhere in your javascript
            script.
        
        */

        placeLandTileBlank: function (x, y, rotationDegrees, container) {
            const [ xOffset, yOffset ] = this.getCoordinatesFromString(this.TERRAIN_TILE_CORNER_OFFSET[rotationDegrees]);

            const displayX = x + xOffset;
            const displayY = y + yOffset;

            const tileContainer = document.createElement('div');
            tileContainer.id = "blank_" + x + "_" + y;
            tileContainer.className = "tile-land-blank-container";
            container.appendChild(tileContainer);


            const tile = document.createElement('div');
            tile.id = "blank_" + x + "_" + y;
            tile.className = "tile-land-blank";
            tile.addEventListener("mouseenter", () => {
                tile.classList.add("tile-hover");
                tileContainer.style.zIndex = 2;
            });
            tile.addEventListener("mouseleave", () => {
                tile.classList.add("tile-hover");
                tileContainer.style.zIndex = 0;
            })

            tileContainer.appendChild(tile);

            tileContainer.style.transform = `rotate(${rotationDegrees}deg)`;
            tileContainer.style.left = `${Math.floor(displayX / 2) * this.TERRAIN_WIDTH}px`;
            tileContainer.style.top = `${Math.floor(displayY / 2) * -this.TERRAIN_WIDTH}px`;
        },

        placeLandTileBlank2: function (x, y, rotation_degrees, tile_id) {
            const [ X_OFFSET, Y_OFFSET ] = this.getCoordinatesFromString(this.TERRAIN_TILE_CORNER_OFFSET[rotation_degrees]);

            const DISPLAY_X = x + X_OFFSET;
            const DISPLAY_Y = y + Y_OFFSET;

            const TERRITORY_OFFSET = this.LAND_TILE_TERRITORY_OFFSETS[rotation_degrees];
            const LEFT_TERRITORY_ID = this.constructTerritoryName(x, y, TERRITORY_OFFSET['left']);
            const RIGHT_TERRITORY_ID = this.constructTerritoryName(x, y, TERRITORY_OFFSET['right']);
            const ENCHANTEDLAND_TERRITORY_ID = this.constructTerritoryName(x, y, TERRITORY_OFFSET['enchantedland']);

            element_id = `blank_${tile_id}_${x}_${y}`

            document.getElementsByClassName('scrollmap_scrollable')[0].insertAdjacentHTML('beforeend', `
                <div id="${element_id}" class="tile-land-container">
                    <div id="${element_id}-image" class="tile-land-background"></div>
                    <div id="${LEFT_TERRITORY_ID}" class="terrain-hitbox left-terrain"></div>
                    <div id="${RIGHT_TERRITORY_ID}" class="terrain-hitbox right-terrain"></div>
                    <div id="${ENCHANTEDLAND_TERRITORY_ID}" class="enchanted-circle" style="background-color: white;opacity: 60%;"></div>
                </div>
            `);

            let tile_image = document.getElementById(`${element_id}-image`);
            const [ BACKGROUNDPOSITION_X, BACKGROUNDPOSITION_Y ] = this.getLandTileBackgroundPosition(tile_id);
            tile_image.style.backgroundPositionX = `${BACKGROUNDPOSITION_X}px`;
            tile_image.style.backgroundPositionY = `${BACKGROUNDPOSITION_Y}px`;
            tile_image.style.display = "none"

            let tile = document.getElementById(element_id);
            tile.style.transform = `rotate(${rotation_degrees}deg)`;
            tile.style.left = `${Math.floor(DISPLAY_X / 2) * this.TERRAIN_WIDTH}px`;
            tile.style.top = `${Math.floor(DISPLAY_Y / 2) * -this.TERRAIN_WIDTH}px`;

            const el = document.getElementById(element_id);
            const circle = el.getElementsByClassName("enchanted-circle")[0];
            circle.addEventListener("mouseenter", () => {
                tile_image.style.display = ""
            });
            circle.addEventListener("mouseleave", () => {
                tile_image.style.display = "none"
            })
        },

        placeLandTileBlank3: function (x, y, rotation_degrees, tile_id) {
            const [ xOffset, yOffset ] = this.getCoordinatesFromString(this.TERRAIN_TILE_CORNER_OFFSET[rotation_degrees]);

            const displayX = x + xOffset;
            const displayY = y + yOffset;

            const TERRITORY_OFFSET = this.LAND_TILE_TERRITORY_OFFSETS[rotation_degrees];
            const LEFT_TERRITORY_ID = this.constructTerritoryName(x, y, TERRITORY_OFFSET['left']);
            const RIGHT_TERRITORY_ID = this.constructTerritoryName(x, y, TERRITORY_OFFSET['right']);
            const ENCHANTEDLAND_TERRITORY_ID = this.constructTerritoryName(x, y, TERRITORY_OFFSET['enchantedland']);

            const element_id = `blank_${tile_id}_${x}_${y}`

            document.getElementsByClassName('scrollmap_scrollable')[0].insertAdjacentHTML('beforeend', `
                <div id="${element_id}" class="tile-land-container">
                    <div id="${element_id}-image" class="tile-land-background"></div>
                    <div id="${LEFT_TERRITORY_ID}" class="terrain-hitbox left-terrain"></div>
                    <div id="${RIGHT_TERRITORY_ID}" class="terrain-hitbox right-terrain"></div>
                    <div id="${ENCHANTEDLAND_TERRITORY_ID}" class="enchanted-circle" style="background-color: white;opacity: 60%;"></div>
                </div>
            `);

            let tile_image = document.getElementById(`${element_id}-image`);
            const [ BACKGROUNDPOSITION_X, BACKGROUNDPOSITION_Y ] = this.getLandTileBackgroundPosition(tile_id);
            tile_image.style.backgroundPositionX = `${BACKGROUNDPOSITION_X}px`;
            tile_image.style.backgroundPositionY = `${BACKGROUNDPOSITION_Y}px`;
            tile_image.style.display = "none"

            let tile = document.getElementById(element_id);
            tile.style.transform = `rotate(${rotation_degrees}deg)`;
            tile.style.left = `${Math.floor(displayX / 2) * this.TERRAIN_WIDTH}px`;
            tile.style.top = `${Math.floor(displayY / 2) * -this.TERRAIN_WIDTH}px`;

            const el = document.getElementById(element_id);
            const circle = el.getElementsByClassName("enchanted-circle")[0];
            circle.addEventListener("mouseenter", () => {
                tile_image.style.display = ""
            });
            circle.addEventListener("mouseleave", () => {
                tile_image.style.display = "none"
            })
        },

        placeLandTileBlank4: function(tileId, x, y, rotationDegrees) {
            const elementId = `blank_${tileId}_${x}_${y}`

            const legalTileContainer = document.getElementById('legal-tile-container');
            
            const blankLandTileContainer = document.createElement('div');
            blankLandTileContainer.id = elementId;
            blankLandTileContainer.classList.add('tile-land-blank-container');
            blankLandTileContainer.style.zIndex = x + y;
            
            const tileBlankImage = document.createElement('div');
            tileBlankImage.id = ``;
            tileBlankImage.classList.add('tile-land-blank');
            blankLandTileContainer.appendChild(tileBlankImage);

            const tileBackgroundImage = document.createElement('div');
            tileBackgroundImage.id = `${elementId}-image`;
            tileBackgroundImage.classList.add('tile-land-background');
            tileBackgroundImage.style.display = "none";
            blankLandTileContainer.appendChild(tileBackgroundImage);

            const TERRITORY_OFFSET = this.LAND_TILE_TERRITORY_OFFSETS[rotationDegrees];
            const leftTerritoryId = this.constructTerritoryName(x, y, TERRITORY_OFFSET['left']);
            const rightTerritoryId = this.constructTerritoryName(x, y, TERRITORY_OFFSET['right']);
            const enchantedLandTerritoryId = this.constructTerritoryName(x, y, TERRITORY_OFFSET['enchantedland']);

            const leftTerritory = document.createElement('div');
            leftTerritory.id = leftTerritoryId;
            leftTerritory.classList.add("terrain-hitbox", "left-terrain");
            blankLandTileContainer.appendChild(leftTerritory);

            const rightTerritory = document.createElement('div');
            rightTerritory.id = rightTerritoryId;
            rightTerritory.classList.add("terrain-hitbox", "right-terrain");
            blankLandTileContainer.appendChild(rightTerritory);

            const enchantedLand = document.createElement('div');
            enchantedLand.id = enchantedLandTerritoryId;
            enchantedLand.classList.add("enchanted-circle");
            blankLandTileContainer.appendChild(enchantedLand);

            // const enchantedCircle = document.createElement('div');
            // enchantedCircle.id = `${elementId}-circle`;
            // enchantedCircle.classList.add('enchanted-circle');
            // blankLandTileContainer.appendChild(enchantedCircle);

            // .insertAdjacentHTML('beforeend', `
            //     <div id="${elementId}" class="tile-land-blank-container">
            //         <div id="${elementId}-image" class="tile-land-background"></div>
            //         <div id="${elementId}-image" class="tile-land-background"></div>
            //     </div>
            // `);

            const [ BACKGROUNDPOSITION_X, BACKGROUNDPOSITION_Y ] = this.getLandTileBackgroundPosition(tileId);
            tileBackgroundImage.style.backgroundPositionX = `${BACKGROUNDPOSITION_X}px`;
            tileBackgroundImage.style.backgroundPositionY = `${BACKGROUNDPOSITION_Y}px`;
            tileBackgroundImage.style.display = "none";

            const [ xOffset, yOffset ] = this.getCoordinatesFromString(this.TERRAIN_TILE_CORNER_OFFSET[rotationDegrees]);
            const displayX = x + xOffset;
            const displayY = y + yOffset;
            blankLandTileContainer.style.left = `${Math.floor(displayX / 2) * this.TERRAIN_WIDTH}px`;
            blankLandTileContainer.style.top = `${Math.floor(displayY / 2) * -this.TERRAIN_WIDTH}px`;
            blankLandTileContainer.style.transform = `rotate(${rotationDegrees}deg)`;

            legalTileContainer.appendChild(blankLandTileContainer);

            leftTerritory.addEventListener("mouseenter", () => {
                tileBackgroundImage.style.display = "";
                // blankLandTileContainer.style.zIndex = 100;
            });
            leftTerritory.addEventListener("mouseleave", () => {
                tileBackgroundImage.style.display = "none";
                // blankLandTileContainer.style.zIndex = x + y;
            })

            rightTerritory.addEventListener("mouseenter", () => {
                tileBackgroundImage.style.display = "";
                // blankLandTileContainer.style.zIndex = 100;
            });
            rightTerritory.addEventListener("mouseleave", () => {
                tileBackgroundImage.style.display = "none";
                // blankLandTileContainer.style.zIndex = x + y;
            })

            enchantedLand.addEventListener("mouseenter", () => {
                tileBackgroundImage.style.display = "";
                // blankLandTileContainer.style.zIndex = 100;
            });
            enchantedLand.addEventListener("mouseleave", () => {
                tileBackgroundImage.style.display = "none";
                // blankLandTileContainer.style.zIndex = x + y;
            })


            // const tile_image = document.getElementById(`${tileBackgroundImage.id}-image`);
            // const [ BACKGROUNDPOSITION_X, BACKGROUNDPOSITION_Y ] = this.getLandTileBackgroundPosition(tileId);
            // tile_image.style.backgroundPositionX = `${BACKGROUNDPOSITION_X}px`;
            // tile_image.style.backgroundPositionY = `${BACKGROUNDPOSITION_Y}px`;
            // tile_image.style.display = "none";

            // const [ xOffset, yOffset ] = this.getCoordinatesFromString(this.TERRAIN_TILE_CORNER_OFFSET[rotationDegrees]);
            // const displayX = x + xOffset;
            // const displayY = y + yOffset;
            // const tile = document.getElementById(elementId);
            // tile.style.left = `${Math.floor(displayX / 2) * this.TERRAIN_WIDTH}px`;
            // tile.style.top = `${Math.floor(displayY / 2) * -this.TERRAIN_WIDTH}px`;
            // tile.style.transform = `rotate(${rotationDegrees}deg)`;

            // const el = document.getElementById(elementId);
            // const circle = el.getElementsByClassName("enchanted-circle")[0];
            // circle.addEventListener("mouseenter", () => {
            //     tile_image.style.display = ""
            // });
            // circle.addEventListener("mouseleave", () => {
            //     tile_image.style.display = "none"
            // })
        },

        placeLandTile: function (x, y, rotation_degrees, tile_id) {
            const [ X_OFFSET, Y_OFFSET ] = this.getCoordinatesFromString(this.TERRAIN_TILE_CORNER_OFFSET[rotation_degrees]);

            const DISPLAY_X = x + X_OFFSET;
            const DISPLAY_Y = y + Y_OFFSET;

            const TERRITORY_OFFSET = this.LAND_TILE_TERRITORY_OFFSETS[rotation_degrees];
            const LEFT_TERRITORY_ID = this.constructTerritoryName(x, y, TERRITORY_OFFSET['left']);
            const RIGHT_TERRITORY_ID = this.constructTerritoryName(x, y, TERRITORY_OFFSET['right']);
            const ENCHANTEDLAND_TERRITORY_ID = this.constructTerritoryName(x, y, TERRITORY_OFFSET['enchantedland']);

            document.getElementsByClassName('scrollmap_scrollable')[0].insertAdjacentHTML('beforeend', `
                <div id="${tile_id}" class="tile-land-container">
                    <div id="${tile_id}-image" class="tile-land-background"></div>
                    <div id="${LEFT_TERRITORY_ID}" class="terrain-hitbox left-terrain"></div>
                    <div id="${RIGHT_TERRITORY_ID}" class="terrain-hitbox right-terrain"></div>
                    <div id="${ENCHANTEDLAND_TERRITORY_ID}" class="enchanted-circle"></div>
                </div>
            `);

            let tile_image = document.getElementById(`${tile_id}-image`);
            const [ BACKGROUNDPOSITION_X, BACKGROUNDPOSITION_Y ] = this.getLandTileBackgroundPosition(tile_id);
            tile_image.style.backgroundPositionX = `${BACKGROUNDPOSITION_X}px`;
            tile_image.style.backgroundPositionY = `${BACKGROUNDPOSITION_Y}px`;

            let tile = document.getElementById(tile_id);
            tile.style.transform = `rotate(${rotation_degrees}deg)`;
            tile.style.left = `${Math.floor(DISPLAY_X / 2) * this.TERRAIN_WIDTH}px`;
            tile.style.top = `${Math.floor(DISPLAY_Y / 2) * -this.TERRAIN_WIDTH}px`;
        },

        placeCityTile: function (x, y, rotation_degrees, tile_id) {
            const TERRITORY_ID = `territory_${x}_${y}`;

            const DISPLAY_X = x;
            const DISPLAY_Y = y;

            document.getElementsByClassName('scrollmap_scrollable')[0].insertAdjacentHTML('beforeend', `
                <div id="${tile_id}" class="tile-city-container">
                    <div id="${tile_id}-image" class="tile-city-background"></div>
                    <div id="${TERRITORY_ID}" class="city-hitbox"></div>
                </div>
            `);

            let tile_image = document.getElementById(`${tile_id}-image`);
            const [ backgroundposition_x, backgroundposition_y ] = this.getCityTileBackgroundPosition(tile_id);
            tile_image.style.backgroundPositionX = `${backgroundposition_x}px`;
            tile_image.style.backgroundPositionY = `${backgroundposition_y}px`;
            tile_image.style.transform = `rotate(${rotation_degrees}deg)`;

            let tile = document.getElementById(tile_id);
            tile.style.left = `${Math.floor(DISPLAY_X / 2) * this.TERRAIN_WIDTH - this.CIRCLE_RADIUS}px`;
            tile.style.top = `${Math.floor(DISPLAY_Y / 2) * -this.TERRAIN_WIDTH - this.CIRCLE_RADIUS}px`;
        },

        constructTerritoryName: function (x, y, offset) {
            const [ xOffset, yOffset ] = this.getCoordinatesFromString(offset);

            return `territory_${x + xOffset}_${y + yOffset}`;
        },

        getCoordinatesFromString: function (coordinates_string) {
            const X = parseInt(coordinates_string.split(',')[0]);
            const Y = parseInt(coordinates_string.split(',')[1]);

            return [ X, Y ];
        },

        getLandTileBackgroundPosition: function (tile_id) {
            const ID_NUMBER = parseInt(tile_id.split('_')[1]);
            const X = -1 * (this.LAND_TILE_WIDTH * (ID_NUMBER % 4));
            const Y = -1 * (this.LAND_TILE_HEIGHT * Math.floor(ID_NUMBER / 4) + Math.floor(ID_NUMBER / 4));

            return [ X, Y ];
        },

        getCityTileBackgroundPosition: function(tile_id) {
            const id_number = parseInt(tile_id.split('_')[1]);
            const x = -1 * this.CIRCLE_WIDTH * (id_number % 5);
            const y = -1 * this.CIRCLE_WIDTH * Math.floor(id_number / 5);
            
            return [x, y];
        },

        ///////////////////////////////////////////////////
        //// Player's action
        
        /*
        
            Here, you are defining methods to handle player's action (ex: results of mouse click on 
            game objects).
            
            Most of the time, these methods:
            _ check the action is possible at this game state.
            _ make a call to the game server
        
        */
        
        // Example:
        
        onCardClick: function( card_id )
        {
            console.log( 'onCardClick', card_id );

            this.bgaPerformAction("actPlayCard", { 
                card_id,
            }).then(() =>  {                
                // What to do after the server call if it succeeded
                // (most of the time, nothing, as the game will react to notifs / change of state instead)
            });        
        },    

        
        ///////////////////////////////////////////////////
        //// Reaction to cometD notifications

        /*
            setupNotifications:
            
            In this method, you associate each of your game notifications with your local method to handle it.
            
            Note: game notification names correspond to "notifyAllPlayers" and "notifyPlayer" calls in
                  your asgardschosen.game.php file.
        
        */
        setupNotifications: function()
        {
            console.log( 'notifications subscriptions setup' );
            
            // TODO: here, associate your game notifications with local methods
            
            // Example 1: standard notification handling
            // dojo.subscribe( 'cardPlayed', this, "notif_cardPlayed" );
            
            // Example 2: standard notification handling + tell the user interface to wait
            //            during 3 seconds after calling the method in order to let the players
            //            see what is happening in the game.
            // dojo.subscribe( 'cardPlayed', this, "notif_cardPlayed" );
            // this.notifqueue.setSynchronous( 'cardPlayed', 3000 );
            // 
        },  
        
        // TODO: from this point and below, you can write your game notifications handling methods
        
        /*
        Example:
        
        notif_cardPlayed: function( notif )
        {
            console.log( 'notif_cardPlayed' );
            console.log( notif );
            
            // Note: notif.args contains the arguments specified during you "notifyAllPlayers" / "notifyPlayer" PHP call
            
            // TODO: play the card in the user interface.
        },    
        
        */
   });             
});
