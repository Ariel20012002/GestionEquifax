import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { ResultadoMenuI, ResultadoPermisosI } from '../../../Modelos/login.interface';


@Component({
  selector: 'app-configuracion',
  standalone: true,
  imports: [],
  templateUrl: './configuracion.component.html',
  styleUrl: './configuracion.component.css'
})
export class ConfiguracionComponent implements OnInit{
ngOnInit(): void {
    //this.ListarElementos(1);
  }
  constructor(
    private router: Router,

    private cookeService: CookieService
  ) {}
/**Cargar los permisos que tiene acceso */
/*****************************Para obtener la pagina actual*************************** */
permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Menus: ResultadoMenuI[] = this.permisos.menu;
  MenusReportes!: any[];
  PaginaActual: ResultadoMenuI = this.Menus.find((elemento) => {
    return elemento.men_url === 'configuracion';
  }) as ResultadoMenuI;
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  /******************** */

  BotonNavegar(url: string) {
    this.router.navigate(['/' + url]);
  }
}
