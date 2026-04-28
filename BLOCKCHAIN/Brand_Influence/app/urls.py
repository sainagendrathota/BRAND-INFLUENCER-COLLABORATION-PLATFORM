from django.urls import path
from .views import *

urlpatterns = [
    path('add/campaign/', add_data, name='add_campaign')
]