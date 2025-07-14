import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { 
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI 
} from '../../Modelos/login.interface';
import { ApiService } from '../../service/api.service';
@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent implements OnInit{

  ImgPerfil: string = '';
  constructor(
    private router: Router,
    private api: ApiService,
    private cookeService: CookieService
  ) {}

  ngOnInit(): void {
      this.ImgPerfil = this.cookeService.get('img').trim();
      this.SubMenus();
  }
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);

  Menus: ResultadoMenuI[] = this.permisos.menu;
  Gestor: ResultadoGestorI = this.permisos.gestor;
  GestorNombres = this.Gestor.ges_nombres + ' ' + this.Gestor.ges_apellidos;

  MenuAdminitCount!: number;
  MenuClienteCount!: number;
  MenuGestionarExiste: boolean = false;

  async SubMenus() {
    let MenuAdministracion = this.Menus.filter((elemento: any, index: any) => {
      return (
        elemento.men_url === 'cantones' ||
        elemento.men_url === 'estado' ||
        elemento.men_url === 'estadoseguimiento' ||
        elemento.men_url === 'gestores' ||
        elemento.men_url === 'menus' ||
        elemento.men_url === 'paises' ||
        elemento.men_url === 'planservicio' ||
        elemento.men_url === 'productoservicio' ||
        elemento.men_url === 'parroquias' ||
        elemento.men_url === 'personagestorservicio' ||
        elemento.men_url === 'provincias' ||
        elemento.men_url === 'roles' ||
        elemento.men_url === 'tipocorreo' ||
        elemento.men_url === 'tipodireccion' ||
        elemento.men_url === 'tipolead' ||
        elemento.men_url === 'tiposervicio' ||
        elemento.men_url === 'tipotelefono' ||
        elemento.men_url === 'servicio' ||
        elemento.men_url === 'usuarios' 
      );
    }).sort((a: any, b: any) => a.men_url.localeCompare(b.men_url));

    let MenuCliente = this.Menus.filter((elemento: any, index: any) => {
      return (
        elemento.men_url === 'correo' ||
        elemento.men_url === 'direccion' ||
        elemento.men_url === 'gestionllamada' ||
        elemento.men_url === 'persona' ||
        elemento.men_url === 'telefono'||
        elemento.men_url === 'contrato'
        /*
        ||
        elemento.men_url === 'clientecontrato'
        */
      );
    }).sort((a: any, b: any) => a.men_url.localeCompare(b.men_url));

    this.Menus1 = this.Menus.filter((elemento: any, index: any) => {
      return (
        //elemento.men_url === 'contratogenerado' ||
        elemento.men_url === 'contrato' ||
        elemento.men_url === 'descargarcertificado'||
        elemento.men_url === 'cargar' ||
        elemento.men_url === 'configuracion' ||
        elemento.men_url === 'gestionesrealizadas' ||
        elemento.men_url === 'gestiones' ||
        elemento.men_url === 'reportes'
      );
    }).sort((a: any, b: any) => a.men_url.localeCompare(b.men_url));

    /*
    this.MenuGestion = this.Menus.filter((elemento: any, index: any) => {
      return (
        elemento.men_url === 'gestionesasignadas' ||
        elemento.men_url === 'nuevagestion'
      );
    }).sort((a: any, b: any) => a.men_url.localeCompare(b.men_url));
    */
    /*
    let MenuGestionar = this.Menus.filter((elemento: any, index: any) => {
      return (
        elemento.men_url === 'gestionesasignadas'
      );
    }).sort((a: any, b: any) => a.men_url.localeCompare(b.men_url));
    */

    this.MenuAdminitCount = MenuAdministracion.length;
    this.MenuClienteCount = MenuCliente.length;
    //this.MenuGestionarExiste = MenuGestionar.length > 0 ? true : false;
  }

  Menus1: any[] = [];
  MenuGestion: any[] = [];   
}
