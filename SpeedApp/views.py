from django.shortcuts import render

def home(request):
    
    return render(request, 'home.html')

def fastStart(request):
    
    return render(request, 'fastStart.html')

def lessons(request):
    
    return render(request, 'lessons.html')

def custom(request):
    
    return render(request, 'custom.html')

def custom_game(request):
    texts = [
        "Съешь же ещё этих мягких французских булок, да выпей чаю.",
        "Широкая электрификация южных губерний даст мощный толчок подъёму сельского хозяйства.",
        "В чащах юга жил бы цитрус? Да, но фальшивый экземпляр!",
        "Любя, съешь щипцы, — вздохнёт мэр, — кайф жгуч.",
        "Эх, чужак! Общий съём цен шляп (юфть) — вдрызг!"
    ]
    return render(request, 'custom.html', {'texts': texts})