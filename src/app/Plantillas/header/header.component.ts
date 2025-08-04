import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { 
  ResultadoServicioI,
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI
} from '../../Modelos/login.interface';
import { ApiService } from '../../service/api.service';
import Swal from 'sweetalert2';
import { Location } from '@angular/common';
import { interval, Subscription, take } from 'rxjs';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})

export class HeaderComponent implements OnInit {
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private api: ApiService,
    private cookeService: CookieService,
    private location: Location
  ) {}

  ImgPerfil: string = '';
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);

  ListaServicios: ResultadoServicioI[] = this.permisos.servicio;
  Menus: ResultadoMenuI[] = this.permisos.menu;
  TotalServicios = this.ListaServicios.length;
  Gestor: ResultadoGestorI = this.permisos.gestor;

  SubMenu!: any[];
  MenuAdminitCount!: number;
  MenuClienteCount!: number;
  
  async SubMenus() {
    this.SubMenu = this.Menus.filter((elemento: any, index: any) => {
      return (
      elemento.men_url === 'inicio' ||
      elemento.men_url === 'usuarios' ||
      elemento.men_url === 'gestion'
      );
    }).sort((a: any, b: any) => a.men_url.localeCompare(b.men_url));
    let MenuAdministracion = this.Menus.filter((elemento: any, index: any) => {
      return (
        elemento.men_url === 'cantones' ||
        elemento.men_url === 'calificador' ||
        elemento.men_url === 'estado' ||
        elemento.men_url === 'estadoseguimiento' ||
        elemento.men_url === 'gestores' ||
        elemento.men_url === 'menus' ||
        elemento.men_url === 'paises' ||
        elemento.men_url === 'parroquias' ||
        elemento.men_url === 'planservicio' ||
        elemento.men_url === 'productoservicio' ||
        elemento.men_url === 'personagestorservicio' ||
        elemento.men_url === 'provincias' ||
        elemento.men_url === 'roles' ||
        elemento.men_url === 'tipocorreo' ||
        elemento.men_url === 'tipodireccion' ||
        elemento.men_url === 'tipolead' ||
        elemento.men_url === 'tiposervicio' ||
        elemento.men_url === 'tipotelefono' ||
        elemento.men_url === 'score' ||
        elemento.men_url === 'servicio' ||
        elemento.men_url === 'usuarios'
      );
    }).sort((a: any, b: any) => a.men_url.localeCompare(b.men_url));

    let MenuCliente = this.Menus.filter((elemento: any, index: any) => {
      return elemento.men_url === 'gestionllamada';
    }).sort((a: any, b: any) => a.men_url.localeCompare(b.men_url));
    this.MenuAdminitCount = MenuAdministracion.length;
    this.MenuClienteCount = MenuCliente.length;
  }

  ngOnInit(): void {
    this.SubMenus();
    this.ImgPerfil = this.cookeService.get('img').trim();
    // this.startCountdown();
  }

  public timeLeft: number = 60;
  private countdownSubscription: Subscription | undefined;

  startCountdown(): void {
    this.countdownSubscription = interval(1000)
      .pipe(take(60)) // Limitar a 60 emisiones
      .subscribe(() => {
        this.timeLeft--;
        if (this.timeLeft === 0) {
          localStorage.removeItem('usuario');
          this.cookeService.delete('token_cs');
          this.cookeService.delete('usuarioId');
          this.cookeService.delete('servicio_desc');
          this.cookeService.delete('serv_id');
          this.cookeService.delete('token');
          this.cookeService.delete('img');
          this.modalSesionCerrada('Sesión Cerrada');
          this.router.navigate(['login']);
        }
      });
  }

  ngOnDestroy(): void {
    // Cancelar la suscripción si el componente se destruye
    if (this.countdownSubscription) {
      this.countdownSubscription.unsubscribe();
    }
  }

  SeleccionServicio(servicioId: Number, nombre: string) {
    this.cookeService.delete('serv_id');
    this.cookeService.delete('servicio_desc');

    this.cookeService.set('serv_id', servicioId.toString());
    this.cookeService.set('servicio_desc', nombre);
    location.reload();
  }

  CerrarSesion() {
    Swal.fire({
      title: '¿Cerrar Sesión?',
      text: '',
      icon: 'warning',
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Cerrar Sesión',
    }).then((result) => {
      if (result.isConfirmed) {
        this.api.GetCerrarSesion().subscribe((respuest) => {
          localStorage.removeItem('usuario');
          this.cookeService.delete('token_cs');
          this.cookeService.delete('usuarioId');
          this.cookeService.delete('servicio_desc');
          this.cookeService.delete('serv_id');
          this.cookeService.delete('token');
          this.cookeService.delete('img');
          // this.cookeService.delete('menu');
          // this.cookeService.delete('cartera');
          this.modalSesionCerrada('Sesión Cerrada');
          this.router.navigate(['login']);
        });
      }
    });
  }

  modalSesionCerrada(mensaje: string) {
    Swal.fire({
      position: 'top-end',
      icon: 'success',
      title: mensaje,
      showConfirmButton: false,
      timer: 1500,
    });
  }

  InicioServicio(servicio:any) {
    console.log(servicio)
    let id = this.route.snapshot.paramMap.get('id');
    let val = this.route.snapshot.paramMap.get('val');

    if (id == null && val == null) {
      this.router.navigate(['/inicio',servicio.serv_id,servicio.serv_nombre + ' '+servicio.tippserv_nombre]);
    } else {
      this.router.navigate(['/inicio']);
    }
  }

}
