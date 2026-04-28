from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.http.response import *
from .logic import *
import base64


# Create your views here.
@api_view(['POST'])
def add_data(request):
    campaign_title = request.data.get('campaign_title')
    campaign_description = request.data.get('campaign_description')
    collaboration_type = request.data.get('collaboration_type')
    content_type = request.data.get('content_type')
    proposed_start_date = request.data.get('proposed_start_date')
    proposed_end_date = request.data.get('proposed_end_date')
    brand_id = request.data.get('brand_id')
    influencer_id = request.data.get('influencer_id')
    budget = request.data.get('budget')
    payment_status = request.data.get('payment_status')

    # Required field validation
    if not all([campaign_title, collaboration_type, brand_id, influencer_id]):
        return Response(
            {"error": "Missing required fields: campaign_title, collaboration_type, brand_id, influencer_id"},
            status=status.HTTP_400_BAD_REQUEST
        )
        
    # Prepare blockchain data
    data_to_store = {
        "Type": "Campaign",
        "campaign_title": campaign_title,
        "campaign_description": campaign_description,
        "collaboration_type": collaboration_type,
        "content_type": content_type,
        "proposed_start_date": proposed_start_date,
        "proposed_end_date": proposed_end_date,
        "brand_id": brand_id,
        "influencer_id": influencer_id,
        "budget": budget,
        "payment_status": payment_status,
        "created_at": str(request.data.get('created_at', ''))
    }

    # Optional file upload (like hospital image)
    file = request.FILES.get('file')
    if file:
        file_bytes = file.read()
        file_base64 = base64.b64encode(file_bytes).decode('utf-8')
        data_to_store["file_name"] = file.name
        data_to_store["file_data"] = file_base64

    # Store in blockchain
    result = addNewData(data_to_store)

    if result == "Success":
        return Response(
            {
                "message": "Campaign data stored on blockchain successfully",
                "data": data_to_store
            },
            status=status.HTTP_201_CREATED
        )
    else:
        return Response(
            {"error": f"Blockchain storage failed: {result}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )













@api_view(['POST'])
def hospatial_data(request):
    hospital_name = request.data.get('hospitalName')
    address      = request.data.get('address')
    email        = request.data.get('email')
    password     = request.data.get('password') 
    image_file   = request.FILES.get('image')   

    if not all([hospital_name, address, email, password]):
        return Response(
            {"error": "Missing required fields: hospitalName, address, email, password"},
            status=status.HTTP_400_BAD_REQUEST
        )
        
    data_to_store = {
        "Type":'Hospatial',
        "hospitalName": hospital_name,
        "address": address,
        "email": email,
        "password": password,
        "created_at": str(request.data.get('created_at', ''))
    }

    image_base64 = None
    if image_file:
        # # Optional: validate it's an image (basic check)
        # if not image_file.content_type.startswith('image/'):
        #     return Response(
        #         {"error": "Uploaded file must be an image"},
        #         status=status.HTTP_400_BAD_REQUEST
        #     )
            
        # Read file bytes → base64 encode
        image_bytes = image_file.read()
        image_base64 = base64.b64encode(image_bytes).decode('utf-8')

        # data_to_store["image"] = f"data:{image_file.content_type};base64,{image_base64}"
        data_to_store["image_filename"] = image_file.name
        
    result = addNewData(data_to_store)

    if result == "Success":
        return Response(
            {
                "message": "Hospital data stored on blockchain successfully",
                "data": data_to_store
            },
            status=status.HTTP_201_CREATED
        )
    else:
        return Response(
            {"error": f"Blockchain storage failed: {result}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )




import json

@api_view(['POST'])
def bed_data(request):
    data = request.data
    required_fields = [
        'hospitalId', 'wardNumber', 'roomNumber', 'bedNumber',
        'bedType', 'bedCategory', 'hourlyRate'
    ]
    
    missing = [field for field in required_fields if field not in data]
    if missing:
        return Response(
            {"error": f"Missing required fields: {', '.join(missing)}"},
            status=status.HTTP_400_BAD_REQUEST
        )
        
    bed_data_to_store = {
        "Type":'Bed',
        "hospitalId": data.get("hospitalId"),
        "wardNumber": data.get("wardNumber"),
        "roomNumber": data.get("roomNumber"),
        "bedNumber": data.get("bedNumber"),
        "bedType": data.get("bedType"),
        "bedCategory": data.get("bedCategory"),
        "medicalEquipment": data.get("medicalEquipment", []),
        "isOxygenSupported": bool(data.get("isOxygenSupported", False)),
        "isMonitorAttached": bool(data.get("isMonitorAttached", False)),
        "isEmergencyBed": bool(data.get("isEmergencyBed", False)),
        "hourlyRate": float(data.get("hourlyRate", 0)),              
        "lastCleaned": data.get("lastCleaned"),
        "nextMaintenanceDate": data.get("nextMaintenanceDate"),
        "notes": data.get("notes", ""),
        "recordedAt": data.get("recordedAt") or "auto-generated",
    }

    result = addNewData(bed_data_to_store)
    if result == "Success":
        return Response(
            {
                "message": "Bed data stored on blockchain successfully",
                "bedNumber": bed_data_to_store["bedNumber"],
            },
            status=status.HTTP_201_CREATED
        )
    else:
        return Response(
            {"error": f"Blockchain storage failed: {result}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )



@api_view(['POST'])
def blood_data(request):
    data = request.data
    required = [
        'hospitalId', 'bloodGroup', 'bloodType',
        'unitsAvailable', 'unitsReserved', 'unitsCriticalLevel',
        'expiryDate', 'status'
    ]

    missing = [f for f in required if f not in data]
    if missing:
        return Response(
            {"error": f"Missing required fields: {', '.join(missing)}"},
            status=status.HTTP_400_BAD_REQUEST
        )
        
    blood_entry = {
        "Type":'Blood',
        "hospitalId": data.get("hospitalId"),
        "bloodGroup": data.get("bloodGroup"),
        "bloodType": data.get("bloodType"),
        "unitsAvailable": int(data.get("unitsAvailable", 0)),
        "unitsReserved": int(data.get("unitsReserved", 0)),
        "unitsCriticalLevel": int(data.get("unitsCriticalLevel", 0)),
        "shelfLife": data.get("shelfLife"),
        "collectionDate": data.get("collectionDate"),
        "expiryDate": data.get("expiryDate"),
        "status": data.get("status"),
        "location": data.get("location", "Main Blood Bank"),
        "temperature": data.get("temperature", "2-6°C"),
        "emergencyPriority": data.get("emergencyPriority", "Medium"),
        "recordedAt": data.get("recordedAt") or "auto",
        "unitId": data.get("unitId")                   
    }

    result = addNewData(blood_entry)

    if result == "Success":
        return Response(
            {
                "message": "Blood inventory data stored on blockchain successfully",
                "bloodGroup": blood_entry["bloodGroup"],
                "unitsAvailable": blood_entry["unitsAvailable"],
                "status": blood_entry["status"],
                "expiryDate": blood_entry["expiryDate"]
            },
            status=status.HTTP_201_CREATED
        )

    else:
        return Response(
            {"error": f"Blockchain transaction failed: {result}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )