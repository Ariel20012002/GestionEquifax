import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { ApiService } from '../service/api.service';
import { map, Subject } from 'rxjs';
import { TelefonoI } from '../Modelos/response.interface';

@Injectable({
  providedIn: 'root'
})
export class SignalrService {
  public telefonoRecibido$ = new Subject<TelefonoI>();
  public telefonoActualizado$ = new Subject<TelefonoI>();
  public telefonoEliminado$ = new Subject<number>();
  private hubConnection!: signalR.HubConnection;

  // ✅ Set para evitar recibir duplicados
  private telefonosRecibidosIds = new Set<number>();

  constructor(private api: ApiService) {}

  // ✅ Iniciar conexión si aún no está activa
  // startConnection(): void {
  //   if (this.hubConnection && this.hubConnection.state === signalR.HubConnectionState.Connected) {
  //     console.log('⚠️ La conexión ya está activa, no se reinicia.');
  //     return;
  //   }

  //   const hubUrl = this.api.url.substring(0, this.api.url.length - 4) + 'R_Message';

  //   this.hubConnection = new signalR.HubConnectionBuilder()
  //     .withUrl(hubUrl, {
  //       withCredentials: true
  //     })
  //     .build();

  //   this.hubConnection
  //     .start()
  //     .then(() => {
  //       console.log('✅ Conectado a SignalR');
  //     })
  //     .catch(err => console.error('❌ Error al conectar con SignalR:', err));

  //   // ✅ Escuchar evento una sola vez (nunca duplicar)
  //   this.hubConnection.on('TelefonoNuevo', (msg: TelefonoI) => {
  //     console.log('📥 Teléfono recibido:', msg);
    
    

  //     // Solo emitir si no se ha recibido antes
  //     if (!this.telefonosRecibidosIds.has(msg.telf_id)) {
  //       this.telefonosRecibidosIds.add(msg.telf_id);
  //       this.telefonoRecibido$.next(msg);
  //     } else {
  //       console.log(`🔁 Teléfono con ID ${msg.telf_id} ya fue procesado`);
  //     }
  //   });
  // }

  startConnection(): void {
  if (this.hubConnection && this.hubConnection.state === signalR.HubConnectionState.Connected) {
    console.log('⚠️ La conexión ya está activa, no se reinicia.');
    return;
  }

  const hubUrl = this.api.url.substring(0, this.api.url.length - 4) + 'R_Message';

  this.hubConnection = new signalR.HubConnectionBuilder()
    .withUrl(hubUrl, {
      withCredentials: true
    })
    .build();

  this.hubConnection
    .start()
    .then(() => {
      console.log('✅ Conectado a SignalR');

      // Escucha eventos una vez iniciada la conexión
      this.hubConnection.on('TelefonoNuevo', (msg: TelefonoI) => {
        console.log('📥 Teléfono recibido:', msg);
        if (!this.telefonosRecibidosIds.has(msg.telf_id)) {
          this.telefonosRecibidosIds.add(msg.telf_id);
          this.telefonoRecibido$.next(msg);
        } else {
          console.log(`🔁 Teléfono con ID ${msg.telf_id} ya fue procesado`);
        }
      });

      this.hubConnection.on('TelefonoActualizado', (msg: TelefonoI) => {
        console.log('✏️ Teléfono actualizado:', msg);
        this.telefonoActualizado$.next(msg);
      });

      this.hubConnection.on('TelefonoEliminado', (id: number) => {
        console.log('🗑️ Teléfono eliminado ID:', id);
        this.telefonoEliminado$.next(id);
      });
    })
    .catch(err => console.error('❌ Error al conectar con SignalR:', err));
}
  

  // (Opcional) Enviar mensaje de prueba
  EnvioMensaje(message: string): void {
    this.api.GetEnvioMensaje(message, 'juan', 0).pipe(map(x => {
      console.log(x);
    })).subscribe();
  }
  
}