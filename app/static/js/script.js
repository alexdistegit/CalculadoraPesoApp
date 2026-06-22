document.addEventListener('DOMContentLoaded', () => {
    const productTypeSelect = document.getElementById('productType');
    const unitToggle = document.getElementById('unitToggle');
    const dynamicFieldsContainer = document.getElementById('dynamicFields');
    const calcForm = document.getElementById('calcForm');
    const btnReset = document.getElementById('btnReset');
    const resultsArea = document.getElementById('resultsArea');
    const errorArea = document.getElementById('errorArea');

    // DOM Elements for results
    const weightPerPieceEl = document.getElementById('weightPerPiece');
    const totalWeightEl = document.getElementById('totalWeight');
    const summaryTextEl = document.getElementById('summaryText');

    // Field Configs
    const getFieldConfig = (type) => {
        const isInch = unitToggle.checked;
        const unitLabel = isInch ? '(in)' : '(mm)';
        // Length is always mm according to requirements
        const lenLabel = '(mm)';

        switch (type) {
            case 'Tubo Redondo':
                return [
                    { id: 'diameter_outer', label: `Diâmetro Externo ${unitLabel}`, type: 'float' },
                    { id: 'wall_thickness', label: `Espessura de Parede ${unitLabel}`, type: 'float' },
                    { id: 'length', label: `Comprimento ${lenLabel}`, type: 'float' }
                ];
            case 'Barra Redonda':
                return [
                    { id: 'diameter_outer', label: `Diâmetro ${unitLabel}`, type: 'float' },
                    { id: 'length', label: `Comprimento ${lenLabel}`, type: 'float' }
                ];
            case 'Barra Quadrada/Retangular':
                // Note: The prompt says "Largura (mm)" "Altura (mm)", but also says allow choice.
                // We will allow inch conversion for Width/Height/Thickness.
                return [
                    { id: 'width', label: `Largura ${unitLabel}`, type: 'float' },
                    { id: 'height', label: `Altura/Espessura ${unitLabel}`, type: 'float' },
                    { id: 'length', label: `Comprimento ${lenLabel}`, type: 'float' }
                ];
            case 'Chapa':
                return [
                    { id: 'thickness', label: `Espessura ${unitLabel}`, type: 'float' },
                    { id: 'width', label: `Largura ${unitLabel}`, type: 'float' },
                    { id: 'length', label: `Comprimento ${lenLabel}`, type: 'float' }
                ];
            default:
                return [];
        }
    };

    function renderFields() {
        const type = productTypeSelect.value;
        const boxes = getFieldConfig(type);

        // Save current values if possible (simple persistence when switching units)
        // For simplicity, we might just clear or keep if ID matches.
        const currentValues = {};
        const inputs = dynamicFieldsContainer.querySelectorAll('input');
        inputs.forEach(inp => currentValues[inp.id] = inp.value);

        dynamicFieldsContainer.innerHTML = '';

        boxes.forEach(box => {
            const div = document.createElement('div');
            // Full width if odd number of items or specific logic? 
            // The CSS grid handles 2 columns.

            div.className = 'form-group';

            const label = document.createElement('label');
            label.htmlFor = box.id;
            label.textContent = box.label;

            const input = document.createElement('input');
            input.type = 'number';
            input.id = box.id;
            input.step = 'any';
            input.required = true;
            input.min = '0.0001'; // Avoid zero

            if (currentValues[box.id]) {
                input.value = currentValues[box.id];
            }

            div.appendChild(label);
            div.appendChild(input);
            dynamicFieldsContainer.appendChild(div);
        });
    }

    // Event Listeners
    productTypeSelect.addEventListener('change', () => {
        renderFields();
        hideResults();
    });

    unitToggle.addEventListener('change', () => {
        renderFields();
        // Optional: Could try to convert the *values* in the box too, but that might be confusing if user is just toggling to see label. 
        // Let's keep values as is, user decides number.
        hideResults();
    });

    btnReset.addEventListener('click', () => {
        calcForm.reset();
        // Reset manual dynamic fields if needed or just re-render
        renderFields();
        hideResults();
    });

    calcForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideResults();

        try {
            const formData = {
                product_type: productTypeSelect.value,
                material: document.getElementById('material').value,
                quantity: parseInt(document.getElementById('quantity').value)
            };

            const inputs = dynamicFieldsContainer.querySelectorAll('input');
            const isInch = unitToggle.checked;

            inputs.forEach(inp => {
                let val = parseFloat(inp.value);
                if (isNaN(val) || val <= 0) {
                    throw new Error("Todos os campos dimensionais devem ser maiores que zero.");
                }

                // Convert Cross-Section dimensions if Inch is valid
                // Fields to convert: diameter_outer, wall_thickness, width, height, thickness
                // Field to NOT convert: length (always mm per prompt for Tubo/Barra)
                // Wait, Chapa has width/length/thickness. 
                // Detailed prompt:
                // Tubo: Comp(mm).
                // Barra Red: Comp(mm).
                // Barra Quad: Comp(mm).
                // Chapa: Comp(mm).
                // So 'length' is ALWAYS mm. Others depend on toggle.

                if (isInch && inp.id !== 'length') {
                    val = val * 25.4;
                }

                formData[inp.id] = val;
            });

            const response = await fetch('/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Erro ao calcular");
            }

            // Display Results
            weightPerPieceEl.textContent = `${data.weight_per_piece.toFixed(4)} kg`;
            totalWeightEl.textContent = `${data.total_weight.toFixed(2)} kg`;
            summaryTextEl.textContent = data.summary;

            resultsArea.classList.remove('hidden');

        } catch (error) {
            errorArea.textContent = error.message;
            errorArea.classList.remove('hidden');
        }
    });

    function hideResults() {
        resultsArea.classList.add('hidden');
        errorArea.classList.add('hidden');
    }

    // Initial Render
    renderFields();
});
