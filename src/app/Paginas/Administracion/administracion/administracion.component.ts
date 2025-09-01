import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { 
  ResultadoMenuI, 
  ResultadoPermisosI 
} from '../../../Modelos/login.interface';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-administracion',
  templateUrl: './administracion.component.html',
  styleUrl: './administracion.component.css'
})
export class AdministracionComponent implements OnInit {
  constructor(
    private router: Router,
    private cookeService: CookieService
  ) {} 

  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Menus: ResultadoMenuI[] = this.permisos.menu;
  MenusAdministracion!: any[];
  ngOnInit(): void {
    this.SubMenus();
  }

  async SubMenus() {
    this.MenusAdministracion = this.Menus.filter((elemento: any) => {
      return (
        elemento.men_url === 'cantones' ||
        elemento.men_url === 'calificador' ||
        elemento.men_url === 'estado' ||
        elemento.men_url === 'estadoseguimiento' ||
        elemento.men_url === 'gestores' ||
        elemento.men_url === 'menus' ||
        elemento.men_url === 'paises' ||
        elemento.men_url === 'parroquias' ||
        elemento.men_url === 'personagestorservicio' ||
        elemento.men_url === 'planservicio' ||
        elemento.men_url === 'productoservicio' ||
        elemento.men_url === 'provincias' ||
        elemento.men_url === 'roles' ||
        elemento.men_url === 'tipocorreo' ||
        elemento.men_url === 'tipodireccion' ||
        elemento.men_url === 'tipolead' ||
        elemento.men_url === 'tiposervicio' ||
        elemento.men_url === 'tipotelefono' ||
        elemento.men_url === 'score' ||
        elemento.men_url === 'servicio' ||
        elemento.men_url === 'usuarios' ||
        elemento.men_url === 'rol-estado' ||
        elemento.men_url === 'rol-estado-seguimiento'||
        elemento.men_url === 'cargar'

      );
    }).sort((a: any, b: any) => a.men_url.localeCompare(b.men_url));
  } 

  BotonNavegar(url: string) {
    this.router.navigate(['/' + url]);
  }
}