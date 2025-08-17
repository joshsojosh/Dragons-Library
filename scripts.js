// DOM Elements
document.addEventListener('DOMContentLoaded', function() {
    // Tab Navigation
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons and panes
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));
            
            // Add active class to clicked button and corresponding pane
            button.classList.add('active');
            const tabId = button.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');
        });
    });

    // Character Basics
    const charNameInput = document.getElementById('char-name');
    const charRaceSelect = document.getElementById('char-race');
    const charBackgroundSelect = document.getElementById('char-background');
    const charAlignmentSelect = document.getElementById('char-alignment');

    // Preview Elements
    const previewName = document.getElementById('preview-name');
    const previewRace = document.getElementById('preview-race');
    const previewClasses = document.getElementById('preview-classes');
    const previewLevel = document.getElementById('preview-level');
    
    // Update preview when character basics change
    charNameInput.addEventListener('input', updatePreview);
    charRaceSelect.addEventListener('change', updatePreview);
    
    // Ability Scores
    const abilityInputs = {
        str: document.getElementById('str'),
        dex: document.getElementById('dex'),
        con: document.getElementById('con'),
        int: document.getElementById('int'),
        wis: document.getElementById('wis'),
        cha: document.getElementById('cha')
    };
    
    const abilityModifiers = {
        str: document.querySelector('#str + .modifier'),
        dex: document.querySelector('#dex + .modifier'),
        con: document.querySelector('#con + .modifier'),
        int: document.querySelector('#int + .modifier'),
        wis: document.querySelector('#wis + .modifier'),
        cha: document.querySelector('#cha + .modifier')
    };
    
    const previewAbilities = {
        str: document.getElementById('preview-str'),
        dex: document.getElementById('preview-dex'),
        con: document.getElementById('preview-con'),
        int: document.getElementById('preview-int'),
        wis: document.getElementById('preview-wis'),
        cha: document.getElementById('preview-cha')
    };
    
    // Update ability modifiers when scores change
    Object.keys(abilityInputs).forEach(ability => {
        abilityInputs[ability].addEventListener('input', () => {
            updateAbilityModifier(ability);
            updatePreview();
        });
    });
    
    // Ability generation methods
    document.getElementById('standard-array').addEventListener('click', applyStandardArray);
    document.getElementById('point-buy').addEventListener('click', applyPointBuy);
    document.getElementById('roll-stats').addEventListener('click', rollStats);
    
    // Calculate ability modifier
    function calculateModifier(score) {
        return Math.floor((score - 10) / 2);
    }
    
    // Update ability modifier display
    function updateAbilityModifier(ability) {
        const score = parseInt(abilityInputs[ability].value) || 10;
        const modifier = calculateModifier(score);
        const sign = modifier >= 0 ? '+' : '';
        abilityModifiers[ability].textContent = `${sign}${modifier}`;
    }
    
    // Apply standard array (15, 14, 13, 12, 10, 8)
    function applyStandardArray() {
        const standardArray = [15, 14, 13, 12, 10, 8];
        const abilities = Object.keys(abilityInputs);
        
        // Shuffle the array to randomize which ability gets which score
        const shuffledArray = [...standardArray].sort(() => Math.random() - 0.5);
        
        abilities.forEach((ability, index) => {
            abilityInputs[ability].value = shuffledArray[index];
            updateAbilityModifier(ability);
        });
        
        updatePreview();
    }
    
    // Apply point buy system (all start at 8, 27 points to spend)
    function applyPointBuy() {
        // Reset all abilities to 8
        Object.values(abilityInputs).forEach(input => {
            input.value = 8;
        });
        
        // Update modifiers
        Object.keys(abilityInputs).forEach(ability => {
            updateAbilityModifier(ability);
        });
        
        updatePreview();
        
        alert('Point Buy System: All abilities start at 8. You have 27 points to spend.\n\nCost per score:\n9: 1 point\n10: 2 points\n11: 3 points\n12: 4 points\n13: 5 points\n14: 7 points\n15: 9 points');
    }
    
    // Roll for stats (4d6 drop lowest)
    function rollStats() {
        Object.keys(abilityInputs).forEach(ability => {
            // Roll 4d6
            const rolls = Array.from({length: 4}, () => Math.floor(Math.random() * 6) + 1);
            // Sort in descending order
            rolls.sort((a, b) => b - a);
            // Drop the lowest roll and sum
            const sum = rolls.slice(0, 3).reduce((total, num) => total + num, 0);
            
            abilityInputs[ability].value = sum;
            updateAbilityModifier(ability);
        });
        
        updatePreview();
    }
    
    // Update character preview
    function updatePreview() {
        // Update name and race
        previewName.textContent = charNameInput.value || 'Character Name';
        previewRace.textContent = charRaceSelect.options[charRaceSelect.selectedIndex].text || 'Race';
        
        // Update abilities
        Object.keys(previewAbilities).forEach(ability => {
            const score = abilityInputs[ability].value || 10;
            const modifier = calculateModifier(score);
            const sign = modifier >= 0 ? '+' : '';
            previewAbilities[ability].textContent = `${score} (${sign}${modifier})`;
        });
        
        // Update classes and level from multiclassing section
        updateClassesPreview();
    }
    
    // Multiclassing System
    const classListElement = document.getElementById('class-list');
    const classSelectElement = document.getElementById('class-select');
    const levelSelectElement = document.getElementById('level-select');
    const addClassButton = document.getElementById('add-class-btn');
    const errorMessageElement = document.getElementById('error-message');
    const totalLevelElement = document.getElementById('total-level');
    const levelProgressElement = document.getElementById('level-progress');
    
    // Store character classes
    const characterClasses = [];
    
    // Class features by level (simplified for demonstration)
    const classFeatures = {
        barbarian: {
            1: "Rage, Unarmored Defense",
            2: "Reckless Attack, Danger Sense",
            3: "Primal Path",
            // Add more levels as needed
        },
        bard: {
            1: "Spellcasting, Bardic Inspiration",
            2: "Jack of All Trades, Song of Rest",
            3: "Bard College, Expertise",
            // Add more levels as needed
        },
        cleric: {
            1: "Spellcasting, Divine Domain",
            2: "Channel Divinity",
            3: "2nd-level spells",
            // Add more levels as needed
        },
        druid: {
            1: "Druidic, Spellcasting",
            2: "Wild Shape, Druid Circle",
            3: "2nd-level spells",
            // Add more levels as needed
        },
        fighter: {
            1: "Fighting Style, Second Wind",
            2: "Action Surge",
            3: "Martial Archetype",
            // Add more levels as needed
        },
        monk: {
            1: "Unarmored Defense, Martial Arts",
            2: "Ki, Unarmored Movement",
            3: "Monastic Tradition, Deflect Missiles",
            // Add more levels as needed
        },
        paladin: {
            1: "Divine Sense, Lay on Hands",
            2: "Fighting Style, Spellcasting, Divine Smite",
            3: "Sacred Oath, Divine Health",
            // Add more levels as needed
        },
        ranger: {
            1: "Favored Enemy, Natural Explorer",
            2: "Fighting Style, Spellcasting",
            3: "Ranger Conclave, Primeval Awareness",
            // Add more levels as needed
        },
        rogue: {
            1: "Expertise, Sneak Attack, Thieves' Cant",
            2: "Cunning Action",
            3: "Roguish Archetype",
            // Add more levels as needed
        },
        sorcerer: {
            1: "Spellcasting, Sorcerous Origin",
            2: "Font of Magic",
            3: "Metamagic",
            // Add more levels as needed
        },
        warlock: {
            1: "Otherworldly Patron, Pact Magic",
            2: "Eldritch Invocations",
            3: "Pact Boon",
            // Add more levels as needed
        },
        wizard: {
            1: "Spellcasting, Arcane Recovery",
            2: "Arcane Tradition",
            3: "2nd-level spells",
            // Add more levels as needed
        },
        artificer: {
            1: "Magical Tinkering, Spellcasting",
            2: "Infuse Item",
            3: "Artificer Specialist, The Right Tool for the Job",
            // Add more levels as needed
        }
    };
    
    // Add event listener to the add class button
    addClassButton.addEventListener('click', addCharacterClass);
    
    // Update level input max value based on remaining levels
    levelSelectElement.addEventListener('change', validateLevelInput);
    levelSelectElement.addEventListener('input', validateLevelInput);
    
    // Function to add a character class
    function addCharacterClass() {
        const selectedClass = classSelectElement.value;
        const selectedLevel = parseInt(levelSelectElement.value);
        
        // Validate inputs
        if (!selectedClass) {
            showError("Please select a class");
            return;
        }
        
        if (!selectedLevel || selectedLevel < 1 || selectedLevel > 20) {
            showError("Please enter a valid level (1-20)");
            return;
        }
        
        // Check if class already exists
        const existingClassIndex = characterClasses.findIndex(c => c.name === selectedClass);
        
        // Calculate total level including the new class level
        const currentTotalLevel = calculateTotalLevel();
        const newTotalLevel = existingClassIndex >= 0 
            ? currentTotalLevel - characterClasses[existingClassIndex].level + selectedLevel 
            : currentTotalLevel + selectedLevel;
        
        // Validate total level doesn't exceed 20
        if (newTotalLevel > 20) {
            showError(`Cannot add ${selectedLevel} levels of ${selectedClass}. Total level would exceed 20.`);
            return;
        }
        
        // If class already exists, update its level
        if (existingClassIndex >= 0) {
            characterClasses[existingClassIndex].level = selectedLevel;
            updateClassCard(characterClasses[existingClassIndex]);
        } else {
            // Add new class
            const newClass = {
                name: selectedClass,
                level: selectedLevel,
                id: Date.now() // Unique ID for the class card
            };
            
            characterClasses.push(newClass);
            createClassCard(newClass);
        }
        
        // Reset form and update UI
        classSelectElement.value = "";
        levelSelectElement.value = "1";
        clearError();
        updateTotalLevel();
        updateClassesPreview();
    }
    
    // Function to create a class card
    function createClassCard(classData) {
        const classCard = document.createElement('div');
        classCard.className = 'class-card';
        classCard.id = `class-${classData.id}`;
        
        // Format class name with first letter capitalized
        const formattedClassName = classData.name.charAt(0).toUpperCase() + classData.name.slice(1);
        
        // Get features for this class and level
        let featuresHTML = '<div class="class-features"><strong>Features:</strong><ul>';
        for (let i = 1; i <= classData.level; i++) {
            if (classFeatures[classData.name] && classFeatures[classData.name][i]) {
                featuresHTML += `<li>Level ${i}: ${classFeatures[classData.name][i]}</li>`;
            }
        }
        featuresHTML += '</ul></div>';
        
        classCard.innerHTML = `
            <h3>${formattedClassName}</h3>
            <p>Level: ${classData.level}</p>
            ${featuresHTML}
            <button class="remove-class" onclick="removeCharacterClass(${classData.id})">×</button>
        `;
        
        classListElement.appendChild(classCard);
    }
    
    // Function to update an existing class card
    function updateClassCard(classData) {
        const classCard = document.getElementById(`class-${classData.id}`);
        if (classCard) {
            const formattedClassName = classData.name.charAt(0).toUpperCase() + classData.name.slice(1);
            
            // Get features for this class and level
            let featuresHTML = '<div class="class-features"><strong>Features:</strong><ul>';
            for (let i = 1; i <= classData.level; i++) {
                if (classFeatures[classData.name] && classFeatures[classData.name][i]) {
                    featuresHTML += `<li>Level ${i}: ${classFeatures[classData.name][i]}</li>`;
                }
            }
            featuresHTML += '</ul></div>';
            
            classCard.innerHTML = `
                <h3>${formattedClassName}</h3>
                <p>Level: ${classData.level}</p>
                ${featuresHTML}
                <button class="remove-class" onclick="removeCharacterClass(${classData.id})">×</button>
            `;
        }
    }
    
    // Function to remove a character class
    window.removeCharacterClass = function(classId) {
        const classIndex = characterClasses.findIndex(c => c.id === classId);
        if (classIndex >= 0) {
            characterClasses.splice(classIndex, 1);
            
            const classCard = document.getElementById(`class-${classId}`);
            if (classCard) {
                classCard.remove();
            }
            
            updateTotalLevel();
            updateClassesPreview();
        }
    };
    
    // Function to calculate total level
    function calculateTotalLevel() {
        return characterClasses.reduce((total, characterClass) => total + characterClass.level, 0);
    }
    
    // Function to update total level display
    function updateTotalLevel() {
        const totalLevel = calculateTotalLevel();
        totalLevelElement.textContent = totalLevel;
        
        // Update progress bar
        const progressPercentage = (totalLevel / 20) * 100;
        levelProgressElement.style.width = `${progressPercentage}%`;
        
        // Update level input max value
        validateLevelInput();
    }
    
    // Function to validate level input
    function validateLevelInput() {
        const currentTotalLevel = calculateTotalLevel();
        const selectedClass = classSelectElement.value;
        const existingClassIndex = characterClasses.findIndex(c => c.name === selectedClass);
        
        let maxAllowedLevel = 20;
        
        if (existingClassIndex >= 0) {
            // If class already exists, we need to subtract its current level from the total
            maxAllowedLevel = 20 - (currentTotalLevel - characterClasses[existingClassIndex].level);
        } else {
            // If adding a new class, max level is remaining levels
            maxAllowedLevel = 20 - currentTotalLevel;
        }
        
        // Ensure max is at least 1
        maxAllowedLevel = Math.max(1, maxAllowedLevel);
        
        // Update max attribute
        levelSelectElement.max = maxAllowedLevel;
        
        // If current value is greater than max, adjust it
        if (parseInt(levelSelectElement.value) > maxAllowedLevel) {
            levelSelectElement.value = maxAllowedLevel;
        }
    }
    
    // Function to update classes preview
    function updateClassesPreview() {
        if (characterClasses.length === 0) {
            previewClasses.textContent = 'No Class';
            previewLevel.textContent = 'Level 0';
            return;
        }
        
        // Format classes for display
        const classesText = characterClasses.map(c => {
            const className = c.name.charAt(0).toUpperCase() + c.name.slice(1);
            return `${className} ${c.level}`;
        }).join(', ');
        
        previewClasses.textContent = classesText;
        previewLevel.textContent = `Level ${calculateTotalLevel()}`;
    }
    
    // Function to show error message
    function showError(message) {
        errorMessageElement.textContent = message;
    }
    
    // Function to clear error message
    function clearError() {
        errorMessageElement.textContent = '';
    }
    
    // Initialize UI
    updateTotalLevel();
    
    // Initialize ability modifiers
    Object.keys(abilityInputs).forEach(ability => {
        updateAbilityModifier(ability);
    });
    
    // Initialize preview
    updatePreview();
});

