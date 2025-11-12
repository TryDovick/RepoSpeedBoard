from django.urls import path
from django.contrib import admin 
from . import views

urlpatterns = [

    path("", views.home, name="home"),
    path("fastStart/", views.fastStart, name="fastStart"),
    path("lessons/", views.lessons, name="lessons"),
    path("custom/", views.custom_game, name="custom_game"),

]
