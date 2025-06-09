import { Component, OnInit } from '@angular/core';
import { SignalrService } from './service/signalr.service'; // asegúrate que el path es correcto

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'] // corregido: era 'styleUrl' y debe ser 'styleUrls'
})
export class AppComponent implements OnInit {
  title = 'GestionEquifax';

  constructor(private signalrService: SignalrService) {}

  ngOnInit(): void {
    // Iniciar conexión con SignalR
    this.signalrService.startConnection();

    // Escuchar mensajes entrantes
    //this.signalrService.ReciveMensaje(); // sin pasarle nada, ya el service lo maneja
  }
}