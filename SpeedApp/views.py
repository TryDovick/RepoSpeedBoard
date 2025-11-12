from django.shortcuts import render

def home(request):
    
    return render(request, 'home.html')

def fastStart(request):
    
    return render(request, 'fastStart.html')

def lessons(request):
    
    return render(request, 'lessons.html')