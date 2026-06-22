from typing import Optional
from enum import Enum
from pydantic import BaseModel, Field

class MaterialType(str, Enum):
    TITANIO = "Titânio"
    ACO_CARBONO = "Aço Carbono"
    ACO_INOX = "Aço Inox"
    LATAO = "Latão"
    ALUMINIO = "Alumínio"
    MOLIBDENIO = "Molibdênio"
    TUNGSTENIO = "Tungstênio"
    NIQUEL = "Níquel"

class ProductType(str, Enum):
    TUBO_REDONDO = "Tubo Redondo"
    BARRA_REDONDA = "Barra Redonda"
    BARRA_QUADRADA_RETANGULAR = "Barra Quadrada/Retangular"
    CHAPA = "Chapa"

DENSITIES = {
    MaterialType.TITANIO: 4.51,
    MaterialType.ACO_CARBONO: 7.85,
    MaterialType.ACO_INOX: 8.00,
    MaterialType.LATAO: 8.50,
    MaterialType.ALUMINIO: 2.70,
    MaterialType.MOLIBDENIO: 10.20,
    MaterialType.TUNGSTENIO: 19.25,
    MaterialType.NIQUEL: 8.90,
}

class CalculationRequest(BaseModel):
    product_type: ProductType
    material: MaterialType
    quantity: int = Field(..., gt=0, description="Quantity of items")
    
    # Dimensions (all expected in mm from frontend)
    diameter_outer: Optional[float] = Field(None, gt=0)
    wall_thickness: Optional[float] = Field(None, gt=0)
    length: Optional[float] = Field(None, gt=0)
    width: Optional[float] = Field(None, gt=0)
    height: Optional[float] = Field(None, gt=0) # thickness for rect bar or height
    thickness: Optional[float] = Field(None, gt=0) # for plate

class CalculationResult(BaseModel):
    weight_per_piece: float
    total_weight: float
    summary: str

def calculate_weight(req: CalculationRequest) -> CalculationResult:
    density_g_cm3 = DENSITIES[req.material]
    volume_mm3 = 0.0
    
    # Helper to convert mm3 to cm3
    def mm3_to_cm3(v_mm3):
        return v_mm3 / 1000.0

    summary_dims = ""

    if req.product_type == ProductType.TUBO_REDONDO:
        if req.diameter_outer is None or req.wall_thickness is None or req.length is None:
             raise ValueError("Dimensões faltando para Tubo Redondo")
        
        d_ext = req.diameter_outer
        thickness = req.wall_thickness
        d_int = d_ext - (2 * thickness)
        
        if d_int <= 0:
            raise ValueError(f"Dimensões inválidas: Diâmetro interno resultante é {d_int:.2f} mm (<= 0).")

        # V = pi * (R_ext^2 - R_int^2) * L
        # R = D/2
        volume_mm3 = 3.14159265359 * ((d_ext/2)**2 - (d_int/2)**2) * req.length
        summary_dims = f"D.Ext: {d_ext}mm, Esp: {thickness}mm, Comp: {req.length}mm"

    elif req.product_type == ProductType.BARRA_REDONDA:
        if req.diameter_outer is None or req.length is None:
            raise ValueError("Dimensões faltando para Barra Redonda")
        
        d = req.diameter_outer
        volume_mm3 = 3.14159265359 * ((d/2)**2) * req.length
        summary_dims = f"Diâmetro: {d}mm, Comp: {req.length}mm"

    elif req.product_type == ProductType.BARRA_QUADRADA_RETANGULAR:
        if req.width is None or req.height is None or req.length is None:
             raise ValueError("Dimensões faltando para Barra Quadrada/Retangular")
        
        volume_mm3 = req.width * req.height * req.length
        summary_dims = f"Larg: {req.width}mm, Alt: {req.height}mm, Comp: {req.length}mm"

    elif req.product_type == ProductType.CHAPA:
        if req.thickness is None or req.width is None or req.length is None:
             raise ValueError("Dimensões faltando para Chapa")
        
        volume_mm3 = req.thickness * req.width * req.length
        summary_dims = f"Esp: {req.thickness}mm, Larg: {req.width}mm, Comp: {req.length}mm"

    volume_cm3 = mm3_to_cm3(volume_mm3)
    weight_piece_kg = (volume_cm3 * density_g_cm3) / 1000.0
    total_weight_kg = weight_piece_kg * req.quantity

    summary = (f"Tipo: {req.product_type.value} | Material: {req.material.value} | "
               f"Dimensões: {summary_dims} | Qtde: {req.quantity} | "
               f"Peso Total: {total_weight_kg:.2f} kg")

    return CalculationResult(
        weight_per_piece=round(weight_piece_kg, 4),
        total_weight=round(total_weight_kg, 2),
        summary=summary
    )
