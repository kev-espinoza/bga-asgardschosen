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

            const legalTilePlacementCoords = {
                0: {
                    "-5,3": { "type": "land", "rotation": 0, "id": "landtile_7" },
                    "-3,3": { "type": "land", "rotation": 0, "id": "landtile_7" },
                    "1,3": { "type": "land", "rotation": 0, "id": "landtile_7" },
                    "-1,3": { "type": "land", "rotation": 0, "id": "landtile_7" },
                    "3,3": { "type": "land", "rotation": 0, "id": "landtile_7" },
                    "5,3": { "type": "land", "rotation": 0, "id": "landtile_7" },
                    "-7,1": { "type": "land", "rotation": 0, "id": "landtile_7" },
                    "-7,-1": { "type": "land", "rotation": 0, "id": "landtile_7" },
                    "-5,-3": { "type": "land", "rotation": 0, "id": "landtile_7" },
                    "-3,-5": { "type": "land", "rotation": 0, "id": "landtile_7" },
                    "5,-3": { "type": "land", "rotation": 0, "id": "landtile_7" },
                },
                90: {
                    "-3,5": { "type": "land", "rotation": 90, "id": "landtile_7" },
                    "-1,5": { "type": "land", "rotation": 90, "id": "landtile_7" },
                    "1,5": { "type": "land", "rotation": 90, "id": "landtile_7" },
                    "3,5": { "type": "land", "rotation": 90, "id": "landtile_7" },
                    "5,5": { "type": "land", "rotation": 90, "id": "landtile_7" },
                    "-5,3": { "type": "land", "rotation": 90, "id": "landtile_7" },
                    "-5,-1": { "type": "land", "rotation": 90, "id": "landtile_7" },
                    "-3,-3": { "type": "land", "rotation": 90, "id": "landtile_7" },
                    "-1,-5": { "type": "land", "rotation": 90, "id": "landtile_7" },
                    "1,-5": { "type": "land", "rotation": 90, "id": "landtile_7" },
                    "5,-3": { "type": "land", "rotation": 90, "id": "landtile_7" },
                    "7,1": { "type": "land", "rotation": 90, "id": "landtile_7" },
                },
                180: {
                    "-3,3": { "type": "land", "rotation": 180, "id": "landtile_7" },
                    "1,3": { "type": "land", "rotation": 180, "id": "landtile_7" },
                    "7,3": { "type": "land", "rotation": 180, "id": "landtile_7" },
                    "-5,1": { "type": "land", "rotation": 180, "id": "landtile_7" },
                    "-5,-1": { "type": "land", "rotation": 180, "id": "landtile_7" },
                    "-3,-3": { "type": "land", "rotation": 180, "id": "landtile_7" },
                    "7,-3": { "type": "land", "rotation": 180, "id": "landtile_7" },
                    "-1,-5": { "type": "land", "rotation": 180, "id": "landtile_7" },
                    "1,-5": { "type": "land", "rotation": 180, "id": "landtile_7" },
                },
                270: {
                    "-3,3": { "type": "land", "rotation": 270, "id": "landtile_7" },
                    "-1,3": { "type": "land", "rotation": 270, "id": "landtile_7" },
                    "1,3": { "type": "land", "rotation": 270, "id": "landtile_7" },
                    "3,3": { "type": "land", "rotation": 270, "id": "landtile_7" },
                    "5,3": { "type": "land", "rotation": 270, "id": "landtile_7" },
                    "-5,1": { "type": "land", "rotation": 270, "id": "landtile_7" },
                    "-5,-1": { "type": "land", "rotation": 270, "id": "landtile_7" },
                    "-5,-3": { "type": "land", "rotation": 270, "id": "landtile_7" },
                    "-3,-5": { "type": "land", "rotation": 270, "id": "landtile_7" },
                    "-1,-7": { "type": "land", "rotation": 270, "id": "landtile_7" },
                    "1,-7": { "type": "land", "rotation": 270, "id": "landtile_7" },
                    "5,-5": { "type": "land", "rotation": 270, "id": "landtile_7" },
                    "7,-1": { "type": "land", "rotation": 270, "id": "landtile_7" },
                }
            };

            this.legalTilePlacementCoords = legalTilePlacementCoords;
            this.rotationDegrees = 0;

            this.createLegalTileMap(legalTilePlacementCoords, 0);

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
                    this.bga.statusBar.addActionButton(_('Rotate'), () => {
                        this.rotationDegrees = (this.rotationDegrees + 90) % 360;
                        this.destroyLegalTileMap();
                        this.createLegalTileMap(this.legalTilePlacementCoords, this.rotationDegrees);
                    });
                    this.bga.statusBar.addActionButton(_('Cancel'), () => {
                        this.removeLandTile(this.placedTile);
                        this.createLegalTileMap(this.legalTilePlacementCoords, this.rotationDegrees);
                    });

                }
            }
        },

        ///////////////////////////////////////////////////
        //// Utility methods
        
        /*
        
            Here, you can defines some utility methods that you can use everywhere in your javascript
            script.
        
        */
        destroyLegalTileMap: function() {
            const tileContainer = document.getElementById('legal-tile-container');
            tileContainer.remove();
        },

        // this is actually insane work
        // also really unhappy w these function signatures
        // tileId stuff maybe should go in a map and pass that instead?
        createLegalTileMap: function(legalTilePlacementCoords, rotationDegrees) {
            const scrollmapContainer = document.getElementsByClassName('scrollmap_scrollable')[0];

            // create legalMove container

            // create visual layer

            // create hitbox layer

            // create overlay layer

            // wireup hitboxes w callbacks

            const legalTileContainer = document.createElement('div');
            legalTileContainer.id = "legal-tile-container";
            scrollmapContainer.appendChild(legalTileContainer);

            const visualLayerContainer = document.createElement('div');
            visualLayerContainer.id = 'visual-layer';
            legalTileContainer.appendChild(visualLayerContainer);

            const hitboxLayerContainer = document.createElement('div');
            hitboxLayerContainer.id = 'hitbox-layer';
            legalTileContainer.appendChild(hitboxLayerContainer);

            const overlayLayerContainer = document.createElement('div');
            overlayLayerContainer.id = 'overlay-layer';
            legalTileContainer.appendChild(overlayLayerContainer);

            Object.entries(legalTilePlacementCoords[rotationDegrees]).forEach(([coordinates, tile]) => {
                const [ x, y ] = this.getCoordinatesFromString(coordinates);
                const tileType = tile["type"];
                const tileRotation = tile["rotation"];
                const tileId = tile['id'];

                const background = this.constructLandTileBackground(tileId, false);
                const backgroundTile = this.buildTile(tileId, [ background ]);
                this.placeTile(backgroundTile, x, y, tileRotation, visualLayerContainer);

                const hitboxLeft = this.constructLandTileLeftHitbox(tileId, x, y, tileRotation);
                const hitboxRight = this.constructLandTileRightHitbox(tileId, x, y, tileRotation);
                const hitboxCircle = this.constructLandTileCircleHitbox(tileId, x, y, tileRotation);
                this.setupHitboxEventListeners(hitboxLeft, background, x, y, tileRotation, tileId);
                this.setupHitboxEventListeners(hitboxRight, background, x, y, tileRotation, tileId);
                this.setupHitboxEventListeners(hitboxCircle, background, x, y, tileRotation, tileId);
                const hitboxTile = this.buildTile(tileId, [ hitboxLeft, hitboxRight, hitboxCircle ], x+y, `tile_${x}_${y}_${tileRotation}`);
                this.placeTile(hitboxTile, x, y, tileRotation, hitboxLayerContainer);

                const overlay = this.constructLandTileOverlay();
                const overlayTile = this.buildTile(tileId, [ overlay ]);
                this.placeTile(overlayTile, x, y, tileRotation, overlayLayerContainer);
            });
        },

        buildTile: function(tileId, children, zIndex = null, name = null) {
            const tileContainer = document.createElement('div');
            tileContainer.classList.add('tile-land-container');

            if (name != null) {
                tileContainer.id = name;
            }

            if (zIndex != null) {
                tileContainer.style.zIndex = zIndex;
            }

            children.forEach(child => {
                tileContainer.appendChild(child);
            });

            return tileContainer;
        },

        placeTile: function(tile, x, y, rotationDegrees, parent) {
            const [ xOffset, yOffset ] = this.getCoordinatesFromString(this.TERRAIN_TILE_CORNER_OFFSET[rotationDegrees]);

            const displayX = x + xOffset;
            const displayY = y + yOffset;

            tile.style.transform = `rotate(${rotationDegrees}deg)`;
            tile.style.left = `${Math.floor(displayX / 2) * this.TERRAIN_WIDTH}px`;
            tile.style.top = `${Math.floor(displayY / 2) * -this.TERRAIN_WIDTH}px`;

            parent.appendChild(tile);
        },

        constructLandTileBackground: function(tileId, isVisible) {
            const backgroundImage = document.createElement('div');
            // backgroundImage.id = `${tileId}-image`;
            backgroundImage.classList.add('tile-land-background');

            const [ backgroundPositionX, backgroundPositionY ] = this.getLandTileBackgroundPosition(tileId);
            backgroundImage.style.backgroundPositionX = `${backgroundPositionX}px`;
            backgroundImage.style.backgroundPositionY = `${backgroundPositionY}px`;

            if (!isVisible) {
                backgroundImage.style.display = "none";
            }

            return backgroundImage;
        },

        constructLandTileLeftHitbox: function(tileId, x, y, rotationDegrees) {
            const territoryOffset = this.LAND_TILE_TERRITORY_OFFSETS[rotationDegrees];
            const leftTerrainId = this.constructTerritoryName(x, y, territoryOffset['left']);

            const leftTerrain = document.createElement('div');
            // leftTerrain.id = `${leftTerrainId}_${tileId}`;
            leftTerrain.classList.add("terrain-hitbox", "left-terrain");

            return leftTerrain;
        },

        constructLandTileRightHitbox: function(tileId, x, y, rotationDegrees) {
            const territoryOffset = this.LAND_TILE_TERRITORY_OFFSETS[rotationDegrees];
            const rightTerrainId = this.constructTerritoryName(x, y, territoryOffset['right']);

            const rightTerrain = document.createElement('div');
            // rightTerrain.id = `${rightTerrainId}_${tileId}`;
            rightTerrain.classList.add("terrain-hitbox", "right-terrain");

            return rightTerrain;
        },

        constructLandTileCircleHitbox: function(tileId, x, y, rotationDegrees) {
            const territoryOffset = this.LAND_TILE_TERRITORY_OFFSETS[rotationDegrees];
            const enchantedLandId = this.constructTerritoryName(x, y, territoryOffset['enchantedland']);

            const enchantedLand = document.createElement('div');
            // enchantedLand.id = `${enchantedLandId}_${tileId}`;
            enchantedLand.classList.add("enchanted-circle");

            return enchantedLand;
        },

        constructLandTileOverlay: function() {
            const tileOverlay = document.createElement('div');
            // tileOverlay.id = `${tileId}_overlay`;
            tileOverlay.classList.add("tile-land-blank");

            return tileOverlay;
        },

        setupHitboxEventListeners: function(hitbox, background, x, y, tileRotation, tileId) {
            hitbox.addEventListener("mouseenter", () => {
                background.style.display = "";
            });
            hitbox.addEventListener("mouseleave", () => {
                background.style.display = "none";
            });
            hitbox.addEventListener("click", () => {
                this.placedTile = tileId;
                this.onTilePlaced(x, y, tileRotation, tileId);
            });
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

        removeLandTile(tileId) {
            const tile = document.getElementById(tileId);
            tile.remove();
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

        onTilePlaced: function(x, y, tileRotation, tileId) {
            this.destroyLegalTileMap();
            this.placeLandTile(x, y, tileRotation, tileId);
        },
        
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
