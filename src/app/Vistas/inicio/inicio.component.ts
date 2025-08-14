import {
  AfterViewInit,
  Component,
  Injectable,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { ResultadoGestorI, ResultadoMenuI, ResultadoPermisosI, ResultadoServicioI } from '../../Modelos/login.interface';
import { Fechas } from '../../Control/Fechas';
import { ApiService } from '../../service/api.service';
import { Alertas } from '../../Control/Alerts';
import { catchError, map, timeout } from 'rxjs';
import { auto } from '@popperjs/core';
import { PermisosAcceso } from '../../Control/Permisos';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FiltroCompuesto, GestorI } from '../../Modelos/response.interface';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root',
})
@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.component.html',
  styleUrl: './inicio.component.css'
})
export class InicioComponent implements OnInit {
  constructor(
    private api: ApiService,
    private P_Acceso: PermisosAcceso,
    private alerta: Alertas,
    public fechas: Fechas,
    private router: Router,
    private cookeService: CookieService,
    private route: ActivatedRoute
  ) { }
  PaginaActual: any;
  ngOnInit(): void {
    let id = this.route.snapshot.paramMap.get('id');
    let val = this.route.snapshot.paramMap.get('val');

    this.PaginaActual = this.P_Acceso.checkLocal('inicio');

    if (id == null && val == null) {
      this.randomImageUrl = this.RandomImage();
      this.selectToday();
    } else {
      let select = {
        IdServicio: id,
        Servicio: val,
      };
    }
  }
   permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  // Menu: ResultadoMenuI[] = this.permisos.menu;
  // PaginaActual2: ResultadoMenuI = this.Menu.find((elemento) => {
  //   return elemento.men_url === 'gestionesrealizadas';
  // }) as ResultadoMenuI;
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  // LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  // PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;


  ///////////////////////////////////////   ANIMACION IMAGEN    //////////////////////////////////////////////////
  imageUrls: string[] = [
    // 'home0.gif',
    // 'home1.gif',
    // 'home2.gif',
    'home3.gif',
    // 'home4.gif',
    'home5.gif',
    'home6.gif',
    'home7.gif',
    'home8.gif',
    // 'home9.gif',
    // 'home10.gif',
    // 'home11.gif',
    'home12.gif',
    // 'home13.gif',
    'home14.gif',
    'home15.gif',
    'home16.gif',
    'home17.gif',
    'home18.gif',
    'home19.gif',
    'home20.gif',
    'home21.gif',
    'home22.gif',
    'home23.gif',
  ];
  randomImageUrl: string = '';

  RandomImage(): string {
    const randomIndex = Math.floor(Math.random() * this.imageUrls.length);
    return this.imageUrls[randomIndex];
  }

  FechaCalendario: any;
  onDateSelection(date: NgbDateStruct) {
    console.log('Selected date:', date);
  }


  selectToday() {
    const today = new Date();
    this.FechaCalendario = {
      year: today.getFullYear(),
      month: today.getMonth() + 1,
      day: today.getDate(),
    };
  }

  public generateDayWiseTimeSeries(baseval: any, count: any, yrange: any) {
    var i = 0;
    var series = [];
    while (i < count) {
      var y =
        Math.floor(Math.random() * (yrange.max - yrange.min + 1)) + yrange.min;

      series.push([baseval, y]);
      baseval += 86400000;
      i++;
    }
    return series;
  }

  ///////////////////////////////////////  BARRA FILTROS      //////////////////////////////////////////////////
  BuscarForms = new FormGroup({
    gestor: new FormControl('0', Validators.required),
    estado: new FormControl('0', Validators.required),
    servicio: new FormControl('', Validators.required),
    fecha_inicial: new FormControl('', Validators.required),
    fecha_final: new FormControl('', Validators.required),
    todas: new FormControl(false, Validators.required),
  });
  ResetBuscarForms() {
    this.BuscarForms.reset({
      gestor: '0',
      estado: '0',
      servicio: '',
      fecha_inicial: '',
      fecha_final: '',
      todas: false,
    });
  }


  // ****************************************** ADMINISTRADORES  *****************************************************************
  ServicioSelect: string = '';

  // InicioDatosAdmin: any | null = null;

  EncerarVariables() {
    let id = this.route.snapshot.paramMap.get('id');
    let val = this.route.snapshot.paramMap.get('val');

    if (id == null && val == null) {
      this.ServicioSelect = '';
      this.ResetBuscarForms();
    } else {
      this.router.navigate(['/inicio']);
    }
  }

}
